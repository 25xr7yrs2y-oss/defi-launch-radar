import { dot, logit, mean, quantile, regress, sigmoid } from './regression.ts';

export interface Protocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: Protocol[];
  watchlist: string[];
}

type Mode = 'value' | 'frequency';
type Input = { p: Protocol; group: string; y: number; source?: Protocol };
type Candidate = { structure: 'scale' | 'core' | 'peer families' | 'category' | 'network'; ridge: number };

const architectures: [string, string[]][] = [
  ['Trading', ['Dexs', 'Derivatives', 'Options', 'Synthetics', 'Prediction Market', 'OTC Marketplace', 'Liquidity Manager', 'Options Vault', 'Interest Rate Derivatives']],
  ['Credit', ['Lending', 'CDP', 'Uncollateralized Lending', 'CDP Manager', 'Collateral Markets', 'Collateral Management']],
  ['Managed capital', ['Risk Curators', 'Onchain Capital Allocator', 'Yield Aggregator', 'Yield', 'Farm', 'Leveraged Farming', 'Indexes', 'Basis Trading']],
  ['Asset issuance', ['RWA', 'Stablecoin Wrapper', 'Stablecoin Issuer', 'Dual-Token Stablecoin', 'Algo-Stables', 'Reserve Currency', 'CeDeFi', 'DOR', 'Anchor BTC', 'Decentralized BTC']],
  ['Chain services', ['Chain', 'Staking Pool', 'Restaking', 'Cross Chain Bridge', 'Payments', 'Privacy', 'Governance Incentives', 'Token Locker']],
];
const architectureByCategory = new Map(architectures.flatMap(([family, members]) => members.map(member => [member, family] as const)));

export function isTokenRecorded(p: Protocol): boolean {
  return Boolean(p.gecko_id || p.symbol || p.mcap_usd !== null);
}

const cmp = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
const round = (v: number) => Math.round(v * 10000) / 10000;
const category = (p: Protocol) => p.category || 'Unclassified';
const excluded = new Set(['CEX', 'Bridge', 'Canonical Bridge', 'Liquid Staking', 'Liquid Restaking', 'Restaked BTC']);
const product = /\b(?:wrapped|staked|staking)\b|\s(?:v\d+(?:\.\d+)?|\d+\.\d+)$/i;

export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (!listedAt) return null;
  const delta = (Date.parse(asOf) - Date.parse(listedAt)) / 86_400_000;
  return Number.isFinite(delta) && delta >= 0 ? Math.floor(delta) : null;
}

function ancestry(protocols: Protocol[]): Map<string, string> {
  const roots = new Map<string, string>();
  const parent = (id: string): string => {
    if (!roots.has(id)) roots.set(id, id);
    const root = roots.get(id)!;
    if (root !== id) roots.set(id, parent(root));
    return roots.get(id)!;
  };
  for (const p of protocols) {
    const slug = parent(p.slug);
    const tag = p.slug.split('-')[0];
    const aliases = ['prefix:' + tag];
    if (p.gecko_id) aliases.push('token:' + p.gecko_id.toLowerCase());
    if (p.symbol) aliases.push('ticker:' + p.symbol.toLowerCase());
    for (const alias of aliases) {
      const a = parent(alias);
      const b = parent(slug);
      if (a !== b) roots.set(a, b);
    }
  }
  const first = new Map<string, string>();
  const groups = new Map<string, string>();
  for (const p of [...protocols].sort((a, b) => cmp(a.slug, b.slug))) {
    const family = parent(p.slug);
    if (!first.has(family)) first.set(family, p.slug);
    groups.set(p.slug, first.get(family)!);
  }
  return groups;
}

function trainingSets(snapshot: Snapshot) {
  const valid = snapshot.protocols.filter(p => p.tvl_usd > 0);
  const families = ancestry(valid);
  const bestExposure = new Map<string, Protocol>();
  for (const p of valid) {
    if (!p.symbol) continue;
    const key = [p.symbol.toLowerCase(), category(p)].join('/');
    if (p.tvl_usd > (bestExposure.get(key)?.tvl_usd ?? 0)) bestExposure.set(key, p);
  }
  const value: Input[] = [];
  for (const p of valid) {
    if (!p.gecko_id || !p.mcap_usd || p.mcap_usd < 1 || excluded.has(category(p))) continue;
    const exposure = bestExposure.get([p.symbol?.toLowerCase(), category(p)].join('/')) ?? p;
    value.push({p: exposure, y: Math.log(p.mcap_usd / exposure.tvl_usd), group: families.get(p.slug)!, source: p});
  }
  const eligible = valid.filter(p => !excluded.has(category(p)) && !product.test(p.name));
  const familyCategory = new Map<string, Protocol>();
  for (const p of eligible) {
    const key = families.get(p.slug)! + '/' + category(p);
    if (p.tvl_usd > (familyCategory.get(key)?.tvl_usd ?? 0)) familyCategory.set(key, p);
  }
  const frequency: Input[] = [...familyCategory.values()].map(p => ({
    p, y: Number(isTokenRecorded(p)), group: families.get(p.slug)!,
  }));
  return {value, frequency};
}

function hashIndex(word: string, salt: number, count: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < word.length; i++) h = Math.imul(h ^ word.charCodeAt(i), 16777619);
  h ^= h >>> 16;
  return (h >>> 0) % count;
}

/** All frequency and scale features are built from the training split. */
function trainModel(rows: Input[], asOf: string, mode: Mode, candidate: Candidate, omitted?: string) {
  const network = candidate.structure === 'network';
  const groupingLabel = candidate.structure === 'peer families' ? 'Peer-family adjustment' : 'Category adjustment';
  const categorical = ['peer families', 'category', 'network'].includes(candidate.structure) && groupingLabel !== omitted;
  const groupFor = (p: Protocol) => candidate.structure === 'peer families' ?
    architectureByCategory.get(category(p)) ?? 'Other' : category(p);
  const depth = new Map<string, Set<string>>();
  for (const row of rows) {
    for (const chain of row.p.chains) {
      if (!depth.has(chain)) depth.set(chain, new Set());
      depth.get(chain)!.add(row.group);
    }
  }
  const categories = categorical ? [...new Set(rows.map(row => groupFor(row.p)))].sort(cmp) : [];
  const categoryIndex = new Map(categories.map((name, i) => [name, i]));
  const labels = ['TVL scale'];
  if (candidate.structure !== 'scale') labels.push('7-day TVL velocity', 'Listing age', 'Listing date missing');
  if (network) labels.push('Chain breadth', 'Tracked chain depth');
  const raw = (p: Protocol) => {
    const age = ageDays(asOf, p.listed_at);
    const change = p.change_7d;
    const x: (number | null)[] = [Math.log(p.tvl_usd)];
    if (candidate.structure !== 'scale') {
      x.push(change === null ? null : Math.asinh(change / 10),
        age === null ? null : Math.log1p(age), age === null ? 1 : 0);
    }
    if (network) {
      x.push(Math.log1p(p.chains.length));
      x.push(p.chains.length ? mean(p.chains.map(c => Math.log1p(depth.get(c)?.size ?? 0))) : null);
    }
    return x;
  };
  const training = rows.map(row => raw(row.p));
  const scales = labels.map((label, k) => {
    if (label === 'Listing date missing') return {low: 0, high: 1, center: 0, spread: 1};
    const sample = training.flatMap(x => x[k] === null ? [] : [x[k]!]);
    const low = quantile(sample, 0.025);
    const high = quantile(sample, 0.975);
    const center = quantile(sample, 0.5);
    const spread = Math.max(0.001, quantile(sample, 0.75) - quantile(sample, 0.25));
    return {low, high, center, spread};
  });
  const vector = (p: Protocol) => {
    const x = raw(p).map((v, k) => {
      if (labels[k] === omitted || (omitted === 'Listing age' && labels[k] === 'Listing date missing')) return 0;
      const {low, high, center, spread} = scales[k];
      const standardized = (Math.min(high, Math.max(low, v ?? center)) - center) / spread;
      return standardized;
    });
    const indicators = categories.map(() => 0);
    const index = categoryIndex.get(groupFor(p));
    if (index !== undefined) indicators[index] = 1;
    return [1, ...x, ...indicators];
  };
  const penalties = [0.000001, ...labels.map(() => candidate.ridge), ...categories.map(() => candidate.ridge)];
  const beta = regress(rows.map(row => ({x: vector(row.p), y: row.y})), penalties, mode, 1.5);
  const predict = (p: Protocol) => {
    const score = dot(beta, vector(p));
    return mode === 'value' ? score : sigmoid(score);
  };
  const drivers = (p: Protocol) => {
    const x = vector(p);
    const contributions = labels.map((label, k) => ({label, effect: x[k + 1] * beta[k + 1]}));
    const index = categoryIndex.get(groupFor(p));
    if (categorical) {
      const offset = labels.length + 1;
      contributions.push({label: groupingLabel, effect: index === undefined ? 0 : beta[offset + index]});
    }
    return contributions.map(({label, effect}) => ({
      label, log_effect: round(effect), multiplier: round(Math.exp(effect)),
    }));
  };
  return {
    candidate, predict, base: beta[0], drivers, tvl_bounds: [scales[0].low, scales[0].high],
    features: [...labels, ...(categorical ? [groupingLabel] : [])],
  };
}

const candidates: Candidate[] = (['scale', 'core', 'peer families', 'category', 'network'] as const).flatMap(structure =>
  [24, 4, 0.5].map(ridge => ({structure, ridge})),
);

function loss(mode: Mode, observed: number, predicted: number): number {
  return mode === 'value' ? Math.abs(predicted - observed) : (predicted - observed) ** 2;
}

function baseline(rows: Input[], mode: Mode): number {
  const ys = rows.map(d => d.y);
  return mode === 'value' ? quantile(ys, 0.5) : mean(ys);
}

function select(rows: Input[], asOf: string, mode: Mode) {
  const evaluation = candidates.map(candidate => {
    const errors: number[] = [];
    for (let fold = 0; fold < 3; fold++) {
      const training = rows.filter(row => hashIndex(row.group, 71, 3) !== fold);
      const model = trainModel(training, asOf, mode, candidate);
      for (const row of rows) {
        if (hashIndex(row.group, 71, 3) === fold) errors.push(loss(mode, row.y, model.predict(row.p)));
      }
    }
    return {candidate, errors, error: mean(errors)};
  });
  const best = evaluation.reduce((a, b) => a.error <= b.error ? a : b);
  if (mode === 'frequency') return best.candidate;
  // Prefer the simplest valuation model inside one paired standard error of the inner-fold optimum.
  return evaluation.find(result => {
    const deltas = result.errors.map((value, i) => value - best.errors[i]);
    const difference = mean(deltas);
    const se = Math.sqrt(mean(deltas.map(value => (value - difference) ** 2)) / Math.max(1, deltas.length - 1));
    return difference <= se;
  })!.candidate;
}

function validate(rows: Input[], asOf: string, mode: Mode) {
  type ValidationPoint = {slug: string; fold: number; y: number; fitted: number; baseline: number; band_hit?: boolean};
  const held: ValidationPoint[] = [];
  const foldPoints: {fold: number; n: number; error: number; baseline: number; model: string}[] = [];
  const foldModels: ReturnType<typeof trainModel>[] = [];
  const ablations = new Map<string, {differences: number[]; folds: number}>();
  for (let fold = 0; fold < 5; fold++) {
    const training = rows.filter(row => hashIndex(row.group, 19, 5) !== fold);
    const test = rows.filter(row => hashIndex(row.group, 19, 5) === fold);
    const model = trainModel(training, asOf, mode, select(training, asOf, mode));
    const ref = baseline(training, mode);
    const points: ValidationPoint[] = test.map(row => ({slug: row.p.slug, fold, y: row.y, fitted: model.predict(row.p), baseline: ref}));
    if (mode === 'value') {
      const errors: number[] = [];
      for (let k = 0; k < 3; k++) {
        const innerTrain = training.filter(row => hashIndex(row.group, 117, 3) !== k);
        const innerTest = training.filter(row => hashIndex(row.group, 117, 3) === k);
        const inner = trainModel(innerTrain, asOf, mode, model.candidate);
        errors.push(...innerTest.map(row => row.y - inner.predict(row.p)));
      }
      const low = quantile(errors, 0.1);
      const high = quantile(errors, 0.9);
      for (const point of points) point.band_hit = point.y - point.fitted >= low && point.y - point.fitted <= high;
    }
    for (const feature of model.features.filter(label => label !== 'Listing date missing')) {
      const reduced = trainModel(training, asOf, mode, model.candidate, feature);
      const pair = ablations.get(feature) ?? {differences: [], folds: 0};
      pair.differences.push(...test.map((row, i) =>
        loss(mode, row.y, reduced.predict(row.p)) - loss(mode, row.y, points[i].fitted)));
      pair.folds++;
      ablations.set(feature, pair);
    }
    foldModels.push(model);
    held.push(...points);
    foldPoints.push({
      fold: fold + 1,
      n: points.length,
      error: round(mean(points.map(p => loss(mode, p.y, p.fitted)))),
      baseline: round(mean(points.map(p => loss(mode, p.y, p.baseline)))),
      model: model.candidate.structure,
    });
  }
  const model = trainModel(rows, asOf, mode, select(rows, asOf, mode));
  const error = round(mean(held.map(p => loss(mode, p.y, p.fitted))));
  const baselineError = round(mean(held.map(p => loss(mode, p.y, p.baseline))));
  const featureTests = [...ablations].map(([feature, result]) => ({
    feature, loss_without_minus_full: round(mean(result.differences)), n: result.differences.length, folds: result.folds,
  }));
  return {held, model, foldModels, foldPoints, error, baselineError, featureTests};
}

function recordingCalibration(held: {y: number; fitted: number}[]) {
  const sorted = [...held].sort((a, b) => a.fitted - b.fitted);
  const calibration = Array.from({length: 5}, (_, i) => {
    const group = sorted.slice(Math.floor(i * sorted.length / 5), Math.floor((i + 1) * sorted.length / 5));
    return {n: group.length, predicted: round(mean(group.map(p => p.fitted))), observed: round(mean(group.map(p => p.y)))};
  });
  const positive = held.filter(p => p.y);
  const negative = held.filter(p => !p.y);
  let concordance = 0;
  for (const yes of positive) {
    for (const no of negative) concordance += yes.fitted > no.fitted ? 1 : yes.fitted === no.fitted ? 0.5 : 0;
  }
  return {calibration, auc: round(concordance / (positive.length * negative.length || 1))};
}

function recentListingCheck(rows: Input[], asOf: string, mode: Mode) {
  const days = mode === 'value' ? 365 : 180;
  const test = rows.filter(row => (ageDays(asOf, row.p.listed_at) ?? Infinity) <= days);
  const heldGroups = new Set(test.map(row => row.group));
  const train = rows.filter(row => (ageDays(asOf, row.p.listed_at) ?? 0) > days && !heldGroups.has(row.group));
  if (test.length < 5 || train.length < 10) return null;
  const model = trainModel(train, asOf, mode, select(train, asOf, mode));
  const ref = baseline(train, mode);
  return {
    days, n: test.length, train_n: train.length,
    error: round(mean(test.map(row => loss(mode, row.y, model.predict(row.p))))),
    baseline: round(mean(test.map(row => loss(mode, row.y, ref)))),
  };
}

/** Inner folds select models. Outer folds measure genuinely unseen protocol families. */
export function fitRadar(snapshot: Snapshot) {
  const {value, frequency} = trainingSets(snapshot);
  if (value.length < 10 || frequency.length < 10) throw new Error('Insufficient labelled protocols in the snapshot');
  const valuation = validate(value, snapshot.as_of, 'value');
  const recording = validate(frequency, snapshot.as_of, 'frequency');
  const residuals = valuation.held.map(p => p.y - p.fitted);
  const lower = quantile(residuals, 0.1);
  const upper = quantile(residuals, 0.9);
  const coverage = mean(valuation.held.map(p => Number(p.band_hit)));
  const evidence = {
    valuation: {
      n: value.length, mae_log: valuation.error, baseline_mae_log: valuation.baselineError,
      median_fold_error: round(quantile(valuation.held.map(p => Math.exp(Math.abs(p.y - p.fitted))), 0.5)),
      coverage80: round(coverage), residual_low: round(lower), residual_high: round(upper),
      features: valuation.model.features, fold_points: valuation.foldPoints, ridge: valuation.model.candidate.ridge,
      feature_tests: valuation.featureTests,
      recent_listings: recentListingCheck(value, snapshot.as_of, 'value'),
    },
    probability: {
      n: frequency.length, positives: frequency.reduce((total, r) => total + r.y, 0),
      prevalence: round(mean(frequency.map(r => r.y))), brier: recording.error, baseline_brier: recording.baselineError,
      ...recordingCalibration(recording.held), features: recording.model.features, fold_points: recording.foldPoints,
      ridge: recording.model.candidate.ridge,
      feature_tests: recording.featureTests,
      recent_listings: recentListingCheck(frequency, snapshot.as_of, 'frequency'),
    },
  };
  const score = (p: Protocol) => {
    const logMultiple = valuation.model.predict(p);
    const fair = p.tvl_usd * Math.exp(logMultiple);
    const chance = recording.model.predict(p);
    const probabilities = recording.foldModels.map(model => model.predict(p));
    const age = ageDays(snapshot.as_of, p.listed_at);
    const peers = value.filter(q => category(q.p) === category(p));
    const usedPeers = (peers.length ? peers : value).map(q => ({
      slug: q.source!.slug, name: q.source!.name, exposure_slug: q.p.slug,
      tvl_usd: q.p.tvl_usd, mcap_usd: q.source!.mcap_usd!, multiple: round(Math.exp(q.y)),
      distance: Math.abs(Math.log(q.p.tvl_usd / p.tvl_usd)),
    })).sort((a, b) => a.distance - b.distance || cmp(a.slug, b.slug)).slice(0, 5)
      .map(({distance: _, ...peer}) => peer);
    const reasons: string[] = [];
    if (peers.length < 3) reasons.push('Fewer than three same-category market-cap labels');
    const [lowTvl, highTvl] = valuation.model.tvl_bounds;
    const logTvl = Math.log(p.tvl_usd);
    if (logTvl < lowTvl || logTvl > highTvl) reasons.push('TVL outside the central training range');
    if (age === null) reasons.push('DefiLlama listing date unavailable');
    const whole = (v: number) => Math.max(1, Math.min(100_000_000_000_000, Math.round(v)));
    return {
      implied_value_usd: whole(fair * chance), conditional_value_usd: whole(fair),
      token_probability: round(chance),
      token_probability_low: round(Math.min(chance, quantile(probabilities, 0.1))),
      token_probability_high: round(Math.max(chance, quantile(probabilities, 0.9))),
      value_low_usd: whole(fair * Math.exp(lower)), value_high_usd: whole(fair * Math.exp(upper)),
      age_days: age, peer_count: peers.length, peer_multiple: round(Math.exp(quantile((peers.length ? peers : value).map(q => q.y), 0.5))),
      peers: usedPeers,
      drivers: valuation.model.drivers(p), value_base_multiple: round(Math.exp(valuation.model.base)),
      probability_drivers: recording.model.drivers(p), probability_base: round(sigmoid(recording.model.base)),
      weak_support: reasons.length > 0, support_reasons: reasons,
    };
  };
  return {evidence, score};
}
