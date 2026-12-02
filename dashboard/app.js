'use strict';

const data = globalThis.RADAR;
const element = (id) => document.getElementById(id);
const byText = (left, right) => left.localeCompare(right, 'en', { numeric: true });
const integer = new Intl.NumberFormat('en-US');
const dollar = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2,
});
const percent = (value) => Number.isFinite(value) ? `${(value * 100).toFixed(1)}%` : '—';
const amount = (value) => Number.isFinite(value) ? dollar.format(value) : '—';
const two = (value) => Number.isFinite(value) ? value.toFixed(2) : '—';
const growth = (change) => Number.isFinite(change) ? `${change > 0 ? '+' : ''}${change.toFixed(2)}%` : '—';
const number = (value) => Number.isFinite(value) ? integer.format(value) : '—';
const sector = (row) => row.category === 'Dexs' ? 'DEX' : row.category || 'Unclassified';
const strip = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);
const bound = (x, min, max) => Math.max(min, Math.min(max, x));

const rankingColumns = [
  ['rank', 'Rank', 'rank'], ['name', 'Protocol', 'protocol'],
  ['implied_value_usd', 'Expected value'], ['conditional_value_usd', 'Conditional cap'],
  ['token_probability', 'Token signal'], ['tvl_usd', 'TVL'], ['change_7d', '7D TVL'],
];
const marketColumns = [
  ['name', 'Protocol', 'protocol'], ['symbol', 'Ticker'], ['mcap_usd', 'Recorded market cap'],
  ['tvl_usd', 'TVL'], ['change_7d', '7D TVL'],
];
const controls = {
  search: element('search'), universe: element('universe'), category: element('category'),
  chain: element('chain'), positive: element('positive-growth'), publicRoute: element('public-route'),
};
const palette = ['#dce9dd', '#e8e4cd', '#dae9e8', '#e1e2f0', '#eddfd2', '#e6ebcc'];
const order = { key: 'rank', direction: 1 };
let view = 'board';
let detailInvoker;

function icon(row) {
  const hash = [...row.slug].reduce((acc, letter) => (acc + letter.charCodeAt(0)) % palette.length, 0);
  const parts = row.name.trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const initials = parts.length > 1 ? parts[0][0] + parts[1][0] : (parts[0] || row.slug).slice(0, 2);
  return `<span class="p-icon" aria-hidden="true" style="--tile:${palette[hash]}">${strip(initials.toUpperCase())}</span>`;
}

function selectOptions(select, values) {
  select.replaceChildren(select.options[0]);
  [...new Set(values)].sort(byText).forEach((value) => select.add(new Option(value, value)));
}

function cohort() {
  if (controls.universe.value === 'recorded') return data.market;
  if (controls.universe.value === 'watchlist') return data.rows.filter((row) => row.watchlist);
  if (controls.universe.value === 'early') return data.rows.filter((row) => !row.watchlist);
  return data.rows;
}

function setFacets() {
  const rows = cohort();
  for (const [control, options] of [
    [controls.category, rows.map(sector)], [controls.chain, rows.flatMap((row) => row.chains)],
  ]) {
    const previous = control.value;
    selectOptions(control, options);
    if (options.includes(previous)) control.value = previous;
  }
}

function compare(left, right) {
  const { key, direction } = order;
  const a = left[key];
  const b = right[key];
  if (a == null && b != null) return 1;
  if (b == null && a != null) return -1;
  const diff = typeof a === 'number' ? a - b : byText(a || '', b || '');
  return direction * diff || byText(left.slug, right.slug);
}

function protocolButton(row, recorded) {
  const context = { 'existing-ecosystem': 'PRODUCT', infrastructure: 'INFRA' }[row.context];
  const chip = recorded ? '' : [row.watchlist ? '<span class="chip">WATCH</span>' : '',
    context ? `<span class="chip">${context}</span>` : ''].filter(Boolean).join(' ');
  const chains = row.chains.length ? row.chains[0] : 'Chain unlisted';
  const extra = row.chains.length > 1 ? ` +${row.chains.length - 1}` : '';
  return `<button type="button" class="protocol-name" data-slug="${strip(row.slug)}">${icon(row)}
    <span class="p-text"><span class="protocol-title">${strip(row.name)}</span>${chip}
    <span class="protocol-meta">${strip(sector(row))} · ${strip(chains + extra)}</span></span></button>`;
}

function renderTable() {
  const recorded = controls.universe.value === 'recorded';
  const columns = recorded ? marketColumns : rankingColumns;
  if (!columns.some(([key]) => order.key === key)) {
    order.key = recorded ? 'mcap_usd' : 'rank';
    order.direction = recorded ? -1 : 1;
  }
  const query = controls.search.value.trim().toLowerCase();
  const rows = cohort();
  const selected = rows.filter((row) => (
    (!query || [row.name, row.slug, row.symbol].some((value) => value?.toLowerCase().includes(query))) &&
    (!controls.category.value || sector(row) === controls.category.value) &&
    (!controls.chain.value || row.chains.includes(controls.chain.value)) &&
    (!controls.positive.checked || row.change_7d > 0) &&
    (recorded || !controls.publicRoute.checked || row.access === 'Public route')
  )).sort(compare);

  element('table-title').textContent = recorded ? 'Recorded tokens' : 'Launch candidates';
  element('ranking-caption').textContent = recorded ? 'Observed snapshot token records' : 'Expected value = conditional cap × token signal';
  element('result-count').textContent = `${number(selected.length)} OF ${number(rows.length)} PROTOCOLS`;
  element('cohort-tag').textContent = recorded ? 'TOKEN RECORDED' : 'NO TOKEN RECORDED IN SNAPSHOT';
  element('route-filter').hidden = recorded;
  element('clear-filters').hidden = !query && controls.universe.value === 'all' && !controls.category.value &&
    !controls.chain.value && !controls.positive.checked && !controls.publicRoute.checked;
  for (const control of [controls.universe, controls.category, controls.chain]) {
    control.classList.toggle('active', control.value !== control.options[0].value);
  }

  element('table-head').innerHTML = `<tr>${columns.map(([key, label, className]) => {
    const sort = order.key === key ? ` aria-sort="${order.direction === 1 ? 'ascending' : 'descending'}"` : '';
    return `<th scope="col" class="${className || ''}"${sort}><button type="button" data-sort="${key}">${label}</button></th>`;
  }).join('')}</tr>`;

  element('table-body').innerHTML = selected.map((row) => {
    const changeClass = row.change_7d > 0 ? 'up' : row.change_7d < 0 ? 'down' : '';
    const name = `<td class="protocol">${protocolButton(row, recorded)}</td>`;
    const activity = `<td>${amount(row.tvl_usd)}</td><td class="${changeClass}">${growth(row.change_7d)}</td>`;
    if (recorded) {
      return `<tr>${name}<td>${strip(row.symbol || '—')}</td><td>${amount(row.mcap_usd)}</td>${activity}</tr>`;
    }
    return `<tr><td class="rank">${String(row.rank).padStart(2, '0')}</td>${name}
      <td class="money-primary">${amount(row.implied_value_usd)}</td><td>${amount(row.conditional_value_usd)}</td>
      <td><span class="signal"><span aria-hidden="true"><i style="width:${bound(row.token_probability * 100, 0, 100)}%"></i></span><span>${percent(row.token_probability)}</span></span></td>
      ${activity}</tr>`;
  }).join('');
  element('empty-state').hidden = selected.length > 0;
  element('empty-state').textContent = 'No protocols match these filters.';
}

function drawDistribution() {
  const canvas = element('distribution');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const series = data.rows.map((row) => Math.log10(row.implied_value_usd));
  const extent = Math.max(0.001, series[0] - series.at(-1));
  const chartStart = 57;
  const points = series.map((value, i) => [
    chartStart + i * (w - chartStart - 4) / Math.max(1, series.length - 1),
    10 + (series[0] - value) / extent * (h - 20),
  ]);
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#456355';
  ctx.font = '11px monospace';
  ctx.fillStyle = '#bdd0c0';
  for (const fraction of [0, 0.5, 1]) {
    const y = 10 + fraction * (h - 20);
    ctx.beginPath(); ctx.moveTo(chartStart, y); ctx.lineTo(w, y); ctx.stroke();
    ctx.fillText(amount(10 ** (series[0] - fraction * extent)), 0, y + 4);
  }
  const fill = ctx.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, '#c6db825c');
  fill.addColorStop(1, '#c6db8208');
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.lineTo(w - 4, h); ctx.lineTo(chartStart, h); ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = '#e0ed99';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  data.rows.forEach((row, i) => {
    if (!row.watchlist) return;
    ctx.beginPath();
    ctx.arc(...points[i], 2.1, 0, Math.PI * 2);
    ctx.fillStyle = '#eff5c5';
    ctx.fill();
  });
}

function driverBars(drivers, unit) {
  const max = Math.max(0.4, ...drivers.map((driver) => Math.abs(driver.log_effect)));
  return `<ul class="model-bars">${drivers.map((driver) => {
    const width = 50 * Math.abs(driver.log_effect) / max;
    const left = driver.log_effect < 0 ? 50 - width : 50;
    const label = unit === 'odds' ? `${two(driver.multiplier)}×` :
      `${driver.log_effect >= 0 ? '+' : '−'}${two(Math.abs(driver.log_effect))}`;
    return `<li><span>${strip(driver.label)}</span><span class="bar" aria-hidden="true"><i class="${driver.log_effect < 0 ? 'negative' : ''}" style="left:${left}%;width:${width}%"></i></span><b>${label}</b></li>`;
  }).join('')}</ul>`;
}

function metric(label, value, note) {
  return `<div><span>${label}</span><strong>${value}</strong>${note ? `<small>${note}</small>` : ''}</div>`;
}

function detailMarkup(row) {
  const comparableRows = row.peers.slice(0, 4).map((peer) => (
    `<li><span>${strip(peer.name)} · ${amount(peer.mcap_usd)} cap</span><strong>${two(peer.multiple)}×</strong></li>`
  )).join('');
  const context = {
    'existing-ecosystem': 'Existing ecosystem token or product',
    infrastructure: 'Infrastructure or restricted access',
  }[row.context];

  return `
    <div class="detail-metrics">
      ${metric('Expected value', amount(row.implied_value_usd), 'Conditional cap × incidence')}
      ${metric('Conditional cap proxy', amount(row.conditional_value_usd), `${amount(row.value_low_usd)}–${amount(row.value_high_usd)} residual band`)}
      ${metric('Token-record signal', percent(row.token_probability), `${percent(row.token_probability_low)}–${percent(row.token_probability_high)} fold range`)}
    </div>
    <div class="detail-facts">
      <span>TVL ${amount(row.tvl_usd)}</span><span>7D TVL ${growth(row.change_7d)}</span>
      <span>TRACKED ${row.age_days == null ? '—' : `${number(row.age_days)} DAYS`}</span>
      <span>${row.watchlist ? 'WATCHLIST' : 'OUTSIDE WATCHLIST'}</span>
    </div>
    <div class="fdv-scenario">
      <strong>Illustrative launch FDV</strong>
      <label>Launch float <select id="launch-float"><option value="0.1">10%</option><option value="0.25" selected>25%</option><option value="0.5">50%</option><option value="1">100%</option></select></label>
      <output id="fdv-value" for="launch-float">${amount(4 * row.conditional_value_usd)}</output>
      <span>Conditional cap ÷ assumed float</span>
    </div>
    <div class="detail-grid">
      <section class="panel">
        <h3>Valuation anatomy</h3>
        <p>TVL × ${two(row.value_base_multiple)}× base multiple × fitted adjustments. Bars show additive effects in log-multiple units.</p>
        ${driverBars(row.drivers, 'value')}
        <h4>Nearest priced references</h4>
        <p>${number(row.peer_count)} same-sector labels · ${two(row.peer_multiple)}× ${row.peer_count ? 'sector' : 'global'} median cap / TVL. Reference multiples provide context.</p>
        <ul class="comps">${comparableRows}</ul>
        <h4>Token-signal odds</h4>
        <p>Reference incidence ${percent(row.probability_base)}. Adjustments multiply snapshot token-record odds.</p>
        ${driverBars(row.probability_drivers, 'odds')}
        ${row.support_reasons.length ? `<p class="support-note">${strip(row.support_reasons.join(' · '))}.</p>` : ''}
      </section>
      <section class="panel">
        <h3>Farm playbook</h3>
        <div class="playbook-meta"><span>${strip(row.mode)}</span><span>${strip(row.access)}</span></div>
        <p><strong>${strip(row.budget)}</strong><br>${strip(row.cadence)}</p>
        ${context ? `<p class="support-note">${context}. Confirm the scope of any rewards.</p>` : ''}
        <ol class="playbook">${row.farm_steps.map((step) => `<li>${strip(step)}</li>`).join('')}</ol>
        <p class="source-line"><strong>Reference</strong> · ${strip(row.reference)}</p>
      </section>
    </div>`;
}

function openDetail(button) {
  const recorded = controls.universe.value === 'recorded';
  const row = (recorded ? data.market : data.rows).find(({ slug }) => slug === button.dataset.slug);
  if (!row) return;
  const sheet = element('detail-sheet');
  const header = `<header class="detail-header">${icon(row)}<div><h2 id="detail-title">${strip(row.name)}</h2>
    <p>${strip(sector(row))} · ${strip(row.chains.join(' / ') || 'Chain unlisted')}</p></div></header>`;
  const market = `<div class="detail-metrics">
    ${metric('Recorded market cap', amount(row.mcap_usd), strip(row.symbol || 'Ticker unlisted'))}
    ${metric('TVL', amount(row.tvl_usd), '')}${metric('7D TVL change', growth(row.change_7d), '')}
    </div><p class="ranking-caption">DefiLlama records a token for this protocol. It appears in the separate market universe.</p>`;
  element('detail-label').textContent = recorded ? 'RECORDED TOKEN' : `PROTOCOL RESEARCH  /  RANK ${String(row.rank).padStart(2, '0')}`;
  element('detail-body').innerHTML = header + (recorded ? market : detailMarkup(row));
  if (!recorded) {
    element('launch-float').addEventListener('change', (event) => {
      element('fdv-value').textContent = amount(row.conditional_value_usd / Number(event.target.value));
    });
  }
  detailInvoker = button;
  sheet.showModal();
  sheet.scrollTop = 0;
  element('close-detail').focus();
}

function drawValidation(calibration, folds) {
  const small = { width: 520, height: 160, margin: 28 };
  const { width, height, margin } = small;
  const prepare = (id) => {
    const canvas = element(id);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.font = '11px monospace';
    ctx.strokeStyle = '#d5dfd3';
    ctx.fillStyle = '#53685c';
    return ctx;
  };

  const reliability = prepare('calibration-chart');
  const axisX = (p) => margin + p * (width - margin * 2);
  const axisY = (p) => height - margin - p * (height - margin - 10);
  reliability.setLineDash([4, 4]);
  reliability.beginPath(); reliability.moveTo(axisX(0), axisY(0)); reliability.lineTo(axisX(1), axisY(1)); reliability.stroke();
  reliability.setLineDash([]);
  for (const [i, point] of calibration.entries()) {
    reliability.beginPath(); reliability.arc(axisX(point.predicted), axisY(point.observed), 5, 0, 2 * Math.PI);
    reliability.fillStyle = '#25644c'; reliability.fill();
    reliability.fillText(String(i + 1), axisX(point.predicted) + 8, axisY(point.observed) - 5);
  }
  reliability.fillStyle = '#53685c';
  reliability.fillText('0% fitted', margin, height - 6);
  reliability.fillText('100% fitted', width - 100, height - 6);
  reliability.fillText('Observed rate', margin, 12);

  const errors = prepare('error-chart');
  const max = Math.max(0.01, ...folds.flatMap((fold) => [fold.error, fold.baseline])) * 1.1;
  const y = (error) => axisY(error / max);
  const step = (width - margin * 2) / folds.length;
  for (const [i, fold] of folds.entries()) {
    const start = margin + i * step + step * 0.25;
    errors.fillStyle = '#cbd7cb'; errors.fillRect(start, y(fold.baseline), 15, axisY(0) - y(fold.baseline));
    errors.fillStyle = '#4b8d6e'; errors.fillRect(start + 18, y(fold.error), 15, axisY(0) - y(fold.error));
    errors.fillStyle = '#53685c'; errors.fillText(`Fold ${fold.fold}`, start - 2, height - 7);
  }
}

function validationStats(stats) {
  return `<div class="stat-strip">${stats.map(([label, value]) => `<div><strong>${value}</strong><span>${label}</span></div>`).join('')}</div>`;
}

function additionalChecks(model, lossLabel) {
  const recent = model.recent_listings;
  return `<details class="extra-evidence"><summary>Recent-listing holdout and feature checks</summary>
    ${recent ? `<p>Within ${recent.days} days of listing (n=${recent.n}), ${lossLabel} was ${recent.error.toFixed(4)} versus ${recent.baseline.toFixed(4)} for the baseline. The training set held ${recent.train_n} older observations.</p>` : ''}
    <table class="checks"><thead><tr><th scope="col">Held-out feature</th><th scope="col">Loss increase when removed</th></tr></thead><tbody>
    ${model.feature_tests.map((test) => `<tr><td>${strip(test.feature)}</td><td>${test.loss_without_minus_full.toFixed(4)}</td></tr>`).join('')}
    </tbody></table>
  </details>`;
}

function renderEvidence() {
  const { valuation: cap, probability: recording } = data.evidence;
  const bins = recording.calibration.map((bin, index) =>
    `Bin ${index + 1}, ${percent(bin.predicted)} fitted, ${percent(bin.observed)} observed (n=${bin.n}).`).join(' ');
  element('evidence-body').innerHTML = `
    <div class="evidence-grid">
      <section class="panel">
        <h3>Conditional market cap</h3>
        <p>${number(cap.n)} priced labels · log cap / TVL · five held-out folds</p>
        ${validationStats([
          ['Model log MAE', two(cap.mae_log)], ['Median baseline MAE', two(cap.baseline_mae_log)],
          ['Median error factor', `${two(cap.median_fold_error)}×`],
        ])}
        <canvas id="error-chart" class="evidence-canvas" role="img" aria-label="${strip(cap.fold_points.map(f => `Fold ${f.fold}, model ${f.error}, baseline ${f.baseline}.`).join(' '))}"></canvas>
        <p>Green bars show model error. Pale bars show error from the training-fold median multiple. The nominal 80% residual band covered ${percent(cap.coverage80)} of held-out labels.</p>
        ${additionalChecks(cap, 'log MAE')}
      </section>
      <section class="panel">
        <h3>Token-record incidence</h3>
        <p>${number(recording.n)} observations · ${number(recording.positives)} token records · five held-out folds</p>
        ${validationStats([
          ['Model Brier score', two(recording.brier)], ['Prevalence baseline', two(recording.baseline_brier)], ['ROC AUC', two(recording.auc)],
        ])}
        <canvas id="calibration-chart" class="evidence-canvas" role="img" aria-label="Held-out incidence by prediction quintile. ${strip(bins)}"></canvas>
        <p>Each dot is a held-out quintile plotted against the ideal calibration diagonal. The probability describes cross-sectional incidence in comparable protocols.</p>
        ${additionalChecks(recording, 'Brier score')}
      </section>
    </div>
    <section class="panel evidence-method">
      <h3>Inputs and interpretation</h3>
      <div class="method-grid">
        <div><h4>Fold design</h4><p>Token identifiers, ticker and slug ancestry group related rows. Five outer group splits measure performance. Three inner group splits select model structure and shrinkage using only outer-training rows.</p></div>
        <div><h4>Value fit</h4><p>TVL is multiplied by a robust fit of circulating-cap multiples in log space. The one-standard-error selection rule retains the simpler model when validation errors are close. Fitted terms: ${strip(cap.features.join(', '))}.</p></div>
        <div><h4>Incidence fit</h4><p>Regularized logistic regression estimates whether DefiLlama records a token. Selected terms: ${strip(recording.features.join(', '))}. Fold ranges show fit sensitivity.</p></div>
        <div><h4>Evidence boundary</h4><p>The snapshot lacks historical launch labels, fully diluted supply, revenue, audit dates, funding and points. The ranking combines the two fitted proxies without timing an issuance event.</p></div>
      </div>
      <p class="source-line">${strip(data.source)}</p>
    </section>`;
  drawValidation(recording.calibration, cap.fold_points);
}

function setView(next) {
  view = next;
  element('board-view').hidden = view !== 'board';
  element('evidence-view').hidden = view !== 'evidence';
  document.querySelectorAll('.top-nav [data-view]').forEach((button) => {
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (view === 'evidence') renderEvidence();
  window.scrollTo(0, 0);
}

function init() {
  const date = element('snapshot-date');
  date.dateTime = data.as_of;
  date.textContent = data.as_of;
  element('metric-ranked').textContent = number(data.rows.length);
  const watch = data.rows.filter((row) => row.watchlist).length;
  element('metric-watch').textContent = `${watch} / ${data.watchlist_size ?? watch}`;
  element('metric-peers').textContent = number(data.evidence.valuation.n);
  element('distribution-peak').textContent = amount(data.rows[0].implied_value_usd);
  element('distribution-name').textContent = data.rows[0].name;
  element('distribution-last').textContent = `RANK ${data.rows.length}`;
  drawDistribution();
  setFacets();
  renderTable();

  controls.search.addEventListener('input', renderTable);
  controls.universe.addEventListener('change', () => {
    order.key = controls.universe.value === 'recorded' ? 'mcap_usd' : 'rank';
    order.direction = order.key === 'rank' ? 1 : -1;
    setFacets();
    renderTable();
  });
  for (const control of [controls.category, controls.chain, controls.positive, controls.publicRoute]) {
    control.addEventListener('change', renderTable);
  }
  element('clear-filters').addEventListener('click', () => {
    controls.search.value = '';
    controls.universe.value = 'all';
    controls.category.value = '';
    controls.chain.value = '';
    controls.positive.checked = false;
    controls.publicRoute.checked = false;
    order.key = 'rank';
    order.direction = 1;
    setFacets();
    renderTable();
    controls.search.focus();
  });
  element('table-head').addEventListener('click', (event) => {
    const button = event.target.closest('[data-sort]');
    if (!button) return;
    const key = button.dataset.sort;
    order.direction = order.key === key ? -order.direction : ['rank', 'name', 'symbol'].includes(key) ? 1 : -1;
    order.key = key;
    renderTable();
    element('table-head').querySelector(`[data-sort="${key}"]`).focus();
  });
  element('table-body').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-slug]');
    if (button) openDetail(button);
  });
  element('close-detail').addEventListener('click', () => element('detail-sheet').close());
  element('detail-sheet').addEventListener('close', () => detailInvoker?.focus());
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.view));
  });
}

if (data?.rows.length) init();
else element('result-count').textContent = 'Dataset missing. Run main.ts and open the generated dashboard.';
