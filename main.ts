import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { buildFarmPlan, selectProtocols } from './lib/farm.ts';
import { fitRadar, isTokenRecorded, type Snapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const { values: options } = parseArgs({
  options: { input: { type: 'string' }, output: { type: 'string' }, 'dashboard-only': { type: 'boolean' } },
});
const source = options.input ?? '/input/snapshot.json';
const input = source.endsWith('.json') ? source : join(source, 'snapshot.json');
const root = import.meta.dirname;
const output = resolve(options.output ?? process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const snapshot = JSON.parse(readFileSync(input, 'utf8')) as Snapshot;
const watchlist = new Set(snapshot.watchlist);
const model = fitRadar(snapshot);

const ordered = selectProtocols(snapshot.protocols, snapshot.watchlist).map((protocol) => ({
  ...protocol,
  ...model.score(protocol),
  watchlist: watchlist.has(protocol.slug),
  ...buildFarmPlan(protocol),
})).sort((left, right) => right.implied_value_usd - left.implied_value_usd
  || (left.slug < right.slug ? -1 : left.slug > right.slug ? 1 : 0));
const rows = ordered.map((row, index) => ({ rank: index + 1, ...row }));
const slugs = new Set(rows.map((row) => row.slug));

if (rows.length < 100 || rows.length > 4000 || slugs.size !== rows.length
    || snapshot.watchlist.some((slug) => !slugs.has(slug))) {
  throw new Error('Board row count, uniqueness or watchlist coverage failed');
}
for (const row of rows) {
  if (!row.name.trim() || !/^\S{1,128}$/.test(row.slug) || isTokenRecorded(row)
      || !Number.isSafeInteger(row.implied_value_usd) || row.implied_value_usd < 1 || row.implied_value_usd > 1e14
      || row.farm_steps.length < 3 || row.farm_steps.length > 12
      || row.farm_steps.some((step) => step.trim().length < 20 || step.trim().length > 600)) {
    throw new Error(`Invalid candidate status, estimate or playbook for ${row.slug}`);
  }
}
if (rows[0].implied_value_usd === rows.at(-1)?.implied_value_usd) throw new Error('Board values are tied');

const board = {
  as_of: snapshot.as_of,
  source: snapshot.source,
  watchlist_size: watchlist.size,
  ranking: 'Conditional circulating-cap proxy × fitted token-record incidence',
  evidence: model.evidence,
  rows,
};
const market = snapshot.protocols.filter(isTokenRecorded).map((p) => ({
  slug: p.slug, name: p.name, category: p.category, chains: p.chains,
  tvl_usd: p.tvl_usd, change_7d: p.change_7d, mcap_usd: p.mcap_usd, symbol: p.symbol,
}));

mkdirSync(output, { recursive: true });
const boardBytes = Buffer.from(`${JSON.stringify(board)}\n`);
if (boardBytes.byteLength > 8 * 1024 * 1024) throw new Error('Board exceeds the contest’s 8 MiB cap');
writeFileSync(join(output, 'board.json'), boardBytes);
const payload = JSON.stringify({ ...board, market, protocolCount: snapshot.protocols.length }).replace(/</g, '\\u003c');
writeFileSync(join(output, 'data.js'), `globalThis.RADAR = ${payload};\n`);
cpSync(join(root, 'dashboard'), join(output, 'dashboard'), { recursive: true });

if (!options['dashboard-only']) {
  const directory = join(root, 'screenshots');
  const captures = existsSync(directory) ? readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.')) : [];
  if (captures.length < 3 || captures.length > 4 || captures.some((entry) => !entry.isFile())) {
    throw new Error('Provide 3–4 real dashboard screenshots. Use --dashboard-only to stage a browser preview.');
  }
  cpSync(directory, join(output, 'screenshots'), { recursive: true });
  const dossier = buildDossier(output, {
    text_max_bytes: 65536,
    screenshots: { max: 4, max_bytes: 512 * 1024 },
    dashboard: { max_files: 400, max_bytes: 4 * 1024 * 1024 },
  });
  if (dossier.byteLength > 1.5 * 1024 * 1024) throw new Error('Dossier exceeds the contest’s 1.5 MiB cap');
  writeFileSync(join(output, 'dossier.json'), dossier);
}

console.log(`${rows.length} ranked protocols · ${watchlist.size} watchlist · ${market.length} token records · ${output}`);
