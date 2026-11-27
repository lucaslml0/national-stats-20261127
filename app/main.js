// Japan in Numbers — hash-routed single-page statistics site.
// Routes: #/ overview · #/population · #/economy · #/labour · #/health
//         #/education · #/environment · #/regions
// All state lives in the URL hash and in the controls on each page; the
// charts are drawn by hand on <canvas>, no libraries, no network.

import { YEARS, META, SERIES, REGIONS, PREFECTURES, seriesById, valueAt, changePct } from './data.js';

const app = document.getElementById('app');
const NAV = ['overview', 'population', 'economy', 'labour', 'health', 'education', 'environment', 'regions'];
const LATEST = 2024;

let year = LATEST;          // year selected in the toolbar (shared across views)
let chartMode = {};         // per-chart line/bar toggle, keyed by chart id
let sortState = {};         // per-table sort: { key, dir }

window.__shotReady = false;

const fmt = (n, d = 1) =>
  n === undefined || n === null ? '—' : n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtInt = (n) => (n === undefined || n === null ? '—' : Math.round(n).toLocaleString('en-US'));

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function deltaBadge(id, yr) {
  const c = changePct(id, yr);
  if (c === null) return '<span class="kpi-delta flat">— vs prior year</span>';
  const cls = Math.abs(c) < 0.05 ? 'flat' : c > 0 ? 'up' : 'down';
  const sign = c > 0 ? '+' : '';
  const arrow = c > 0.05 ? '▲' : c < -0.05 ? '▼' : '•';
  return `<span class="kpi-delta ${cls}">${arrow} ${sign}${fmt(c, 1)}% vs ${yr - 1}</span>`;
}

function kpiCard(id, yr, href) {
  const s = seriesById(id);
  const v = valueAt(id, yr);
  const inner = `
    <div class="kpi-label">${esc(s.label)}</div>
    <div class="kpi-value num">${fmt(v, s.decimals)} <span class="kpi-unit">${esc(s.unit)}</span></div>
    ${deltaBadge(id, yr)}
    <div class="kpi-note">${esc(s.note)}</div>`;
  return `<article class="card kpi">${href ? `<a href="${href}">${inner}</a>` : inner}</article>`;
}

function yearSelect() {
  return `<label for="year-select">Year</label>
    <select id="year-select" aria-label="Select year">${YEARS.map((y) => `<option value="${y}"${y === year ? ' selected' : ''}>${y}</option>`).join('')}</select>`;
}

function toolbar(extra = '') {
  return `<div class="toolbar">${yearSelect()}${extra}<span class="spacer"></span>
    <span class="hint">Latest year: ${LATEST} · Figures rounded · Sources below</span></div>`;
}

function sourcesBlock() {
  return `<section class="card sources"><h3>Sources &amp; notes</h3>
    <ul>${META.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    <p>Figures are rounded for display and compiled from the publications above; where a 2024 value is
    preliminary it is marked in the note. This is an independent site, not an official publication.</p></section>`;
}

/* ---------------- canvas charts (hand-drawn, no libraries) ---------------- */

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || canvas.parentElement.clientWidth || 640;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w, h: height };
}

function drawLineChart(canvas, seriesIds, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas, opts.height || 260);
  const pad = { l: 56, r: 14, t: 14, b: 30 };
  const colors = ['#bc2b32', '#2563eb', '#15803d', '#b45309'];
  const all = seriesIds.flatMap((id) => YEARS.map((y) => seriesById(id).values[y]));
  let min = Math.min(...all), max = Math.max(...all);
  const span = max - min || 1;
  min -= span * 0.12; max += span * 0.12;
  const x = (i) => pad.l + (i * (w - pad.l - pad.r)) / (YEARS.length - 1);
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);

  ctx.strokeStyle = '#e5e9f0'; ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const gy = pad.t + (g * (h - pad.t - pad.b)) / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(w - pad.r, gy); ctx.stroke();
    const val = max - (g * (max - min)) / 4;
    ctx.fillStyle = '#8a93a3'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(fmt(val, opts.decimals ?? 1), pad.l - 8, gy + 4);
  }
  ctx.fillStyle = '#5b6472'; ctx.textAlign = 'center';
  YEARS.forEach((yr, i) => ctx.fillText(String(yr), x(i), h - 8));

  seriesIds.forEach((id, si) => {
    const s = seriesById(id);
    ctx.strokeStyle = colors[si % colors.length]; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath();
    YEARS.forEach((yr, i) => { const px = x(i), py = y(s.values[yr]); i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); });
    ctx.stroke();
    ctx.fillStyle = colors[si % colors.length];
    YEARS.forEach((yr, i) => { ctx.beginPath(); ctx.arc(x(i), y(s.values[yr]), 3.5, 0, Math.PI * 2); ctx.fill(); });
  });
  return colors;
}

function drawBarChart(canvas, seriesId, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas, opts.height || 260);
  const pad = { l: 56, r: 14, t: 14, b: 30 };
  const s = seriesById(seriesId);
  const vals = YEARS.map((y) => s.values[y]);
  const max = Math.max(...vals) * 1.1, min = Math.min(0, Math.min(...vals) * 0.9);
  const bw = ((w - pad.l - pad.r) / YEARS.length) * 0.62;
  const y = (v) => pad.t + ((max - v) / (max - min)) * (h - pad.t - pad.b);
  ctx.strokeStyle = '#e5e9f0'; ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const gy = pad.t + (g * (h - pad.t - pad.b)) / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(w - pad.r, gy); ctx.stroke();
    ctx.fillStyle = '#8a93a3'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(fmt(max - (g * (max - min)) / 4, opts.decimals ?? 1), pad.l - 8, gy + 4);
  }
  YEARS.forEach((yr, i) => {
    const cx = pad.l + ((i + 0.5) * (w - pad.l - pad.r)) / YEARS.length;
    ctx.fillStyle = yr === year ? '#bc2b32' : '#2563eb';
    const top = y(vals[i]);
    ctx.beginPath();
    ctx.roundRect(cx - bw / 2, top, bw, y(min) - top, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#5b6472'; ctx.textAlign = 'center'; ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(String(yr), cx, h - 8);
    ctx.fillStyle = '#1c2333'; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(fmt(vals[i], s.decimals), cx, top - 6);
  });
}

function chartCard(id, title, sub, seriesIds, opts = {}) {
  const mode = chartMode[id] || 'line';
  const multi = seriesIds.length > 1;
  const toggle = multi
    ? ''
    : `<div class="seg" role="group" aria-label="Chart type">
        <button type="button" data-chart="${id}" data-mode="line" aria-pressed="${mode === 'line'}">Line</button>
        <button type="button" data-chart="${id}" data-mode="bar" aria-pressed="${mode === 'bar'}">Bars</button>
      </div>`;
  const legend = multi
    ? `<div class="chart-legend">${seriesIds.map((sid, i) => {
        const c = ['#bc2b32', '#2563eb', '#15803d', '#b45309'][i % 4];
        return `<span><span class="swatch" style="background:${c}"></span>${esc(seriesById(sid).label)} (${esc(seriesById(sid).unit)})</span>`;
      }).join('')}</div>`
    : '';
  return `<section class="card chart-wrap">
    <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap">
      <div><h2>${esc(title)}</h2><p class="card-sub">${esc(sub)}</p></div>${toggle}</div>
    <canvas id="chart-${id}" data-series="${seriesIds.join(',')}" data-mode="${mode}" role="img" aria-label="Chart: ${esc(title)}"></canvas>
    ${legend}</section>`;
}

function renderCharts() {
  document.querySelectorAll('canvas[data-series]').forEach((cv) => {
    const ids = cv.dataset.series.split(',');
    if (cv.dataset.mode === 'bar' && ids.length === 1) drawBarChart(cv, ids[0]);
    else drawLineChart(cv, ids);
  });
}

/* ---------------- sortable tables ---------------- */

function sortRows(rows, key, dir) {
  const copy = [...rows];
  copy.sort((a, b) => {
    const av = a[key], bv = b[key];
    const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return dir === 'asc' ? cmp : -cmp;
  });
  return copy;
}

function sortHeader(tableId, key, label, alignRight = true) {
  const st = sortState[tableId] || {};
  const arrow = st.key === key ? (st.dir === 'asc' ? ' ▲' : ' ▼') : '';
  return `<th${alignRight ? '' : ' style="text-align:left"'}><button type="button" data-sort-table="${tableId}" data-sort-key="${key}">${esc(label)}<span class="arrow">${arrow}</span></button></th>`;
}

/* ---------------- views ---------------- */

function viewOverview() {
  return `
  <div class="page-head">
    <p class="eyebrow">National statistics · Japan</p>
    <h1>Japan in Numbers</h1>
    <p>An independent look at the country in eight sections — population, economy, labour, health,
    education, environment and regions — built from published official statistics, 2019–2024.
    Pick a year above; every chart and headline figure follows it.</p>
  </div>
  ${toolbar()}
  <div class="grid kpis">
    ${kpiCard('population', year, '#/population')}
    ${kpiCard('gdp', year, '#/economy')}
    ${kpiCard('unemployment', year, '#/labour')}
    ${kpiCard('life_expectancy', year, '#/health')}
  </div>
  <div class="grid two" style="margin-top:16px">
    ${chartCard('pop-trend', 'Population is shrinking', 'Total population, million people, 2019–2024', ['population'])}
    ${chartCard('gdp-trend', 'Nominal GDP in dollars', 'Nominal GDP, US$ trillion, 2019–2024', ['gdp'])}
  </div>
  <div class="grid two" style="margin-top:16px">
    <section class="card">
      <h2>Explore by topic</h2>
      <p class="card-sub">Every section has its own charts, tables and sources.</p>
      <ul class="link-list">
        <li><a href="#/population"><span>Population &amp; demographics</span><span>124M people · median age 49.4</span></a></li>
        <li><a href="#/economy"><span>Economy</span><span>GDP $4.0T · inflation 2.7%</span></a></li>
        <li><a href="#/labour"><span>Labour</span><span>69.8M workers · 2.5% unemployed</span></a></li>
        <li><a href="#/health"><span>Health</span><span>Life expectancy 84.1 years</span></a></li>
        <li><a href="#/education"><span>Education</span><span>57.6% go on to university</span></a></li>
        <li><a href="#/environment"><span>Environment &amp; energy</span><span>23.2% renewable electricity</span></a></li>
        <li><a href="#/regions"><span>Regions</span><span>8 regions · 47 prefectures</span></a></li>
      </ul>
    </section>
    <section class="card">
      <h2>Three things to know</h2>
      <div class="insight" style="margin-bottom:12px"><strong>Japan is the world's oldest large society.</strong>
      29.3% of the population is 65 or older and the median age is 49.4 — the highest of any major economy.</div>
      <div class="insight" style="margin-bottom:12px"><strong>The population has fallen every year since 2011.</strong>
      Births (about 720,000 in 2024) are far below deaths (about 1.6 million), so the total drops by roughly half a million a year.</div>
      <div class="insight"><strong>Yet employment keeps rising.</strong> The labour force reached 69.8 million in 2024,
      lifted by more women and older workers staying in work, while unemployment stayed near 2.5%.</div>
    </section>
  </div>
  <div style="margin-top:16px">${sourcesBlock()}</div>`;
}

function seriesTable(ids, yr) {
  const rows = ids.map((id) => {
    const s = seriesById(id);
    return `<tr><td>${esc(s.label)}</td><td class="num">${fmt(s.values[yr], s.decimals)}</td><td class="num">${esc(s.unit)}</td><td class="num">${changePct(id, yr) === null ? '—' : (changePct(id, yr) > 0 ? '+' : '') + fmt(changePct(id, yr), 1) + '%'}</td></tr>`;
  }).join('');
  return `<div class="table-scroll"><table class="data">
    <thead><tr><th style="text-align:left">Indicator</th><th>${yr}</th><th>Unit</th><th>Change vs ${yr - 1}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function sectionPage({ eyebrow, title, intro, kpiIds, chartId, chartTitle, chartSub, chartSeries, tableIds, insight }) {
  return `
  <div class="page-head"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1><p>${intro}</p></div>
  ${toolbar()}
  <div class="grid kpis">${kpiIds.map((id) => kpiCard(id, year)).join('')}</div>
  <div style="margin-top:16px">${chartCard(chartId, chartTitle, chartSub, chartSeries)}</div>
  <div class="grid two" style="margin-top:16px">
    <section class="card"><h2>Indicators in ${year}</h2><p class="card-sub">All series for the selected year.</p>${seriesTable(tableIds, year)}</section>
    <div class="grid" style="align-content:start">
      <section class="card"><h2>Reading the numbers</h2><div class="insight">${insight}</div></section>
      ${sourcesBlock()}
    </div>
  </div>`;
}

function viewPopulation() {
  return sectionPage({
    eyebrow: 'Population & demographics', title: 'Population & demographics',
    intro: 'Japan’s population peaked at about 128 million in 2008 and has fallen every year since. The country is ageing faster than any other large economy: nearly three in ten residents are 65 or older.',
    kpiIds: ['population', 'fertility', 'median_age', 'over65'],
    chartId: 'pop', chartTitle: 'Population and the ageing share', chartSub: 'Total population (millions) and share aged 65+ (%), 2019–2024', chartSeries: ['population', 'over65'],
    tableIds: ['population', 'fertility', 'median_age', 'over65', 'life_expectancy'],
    insight: '<strong>Fewer births, longer lives.</strong> The fertility rate fell to 1.20 children per woman in 2023 while life expectancy held near 84 years. The result is a smaller, older population: the working-age share keeps shrinking even as total employment rises.',
  });
}

function viewEconomy() {
  return sectionPage({
    eyebrow: 'Economy', title: 'Economy',
    intro: 'Japan is the world’s fourth-largest economy in nominal dollars. The dollar value of GDP fell after 2021 as the yen weakened, even while the economy grew in yen terms; consumer prices returned after decades of near-zero inflation.',
    kpiIds: ['gdp', 'gdp_pc', 'cpi', 'debt'],
    chartId: 'eco', chartTitle: 'GDP and inflation', chartSub: 'Nominal GDP (US$ trillion) and consumer price inflation (%), 2019–2024', chartSeries: ['gdp', 'cpi'],
    tableIds: ['gdp', 'gdp_pc', 'cpi', 'exports', 'debt'],
    insight: '<strong>Inflation is back, debt is high.</strong> Prices rose 3.3% in 2023 — the fastest in decades — while general government gross debt stands near 250% of GDP, the highest among advanced economies. Exports of goods were about $713 billion in 2024.',
  });
}

function viewLabour() {
  return sectionPage({
    eyebrow: 'Labour', title: 'Labour',
    intro: 'Japan’s labour market is tight: unemployment has stayed below 3% for a decade, and the labour force keeps growing as more women and older people work. The challenge is not jobs but productivity and wages.',
    kpiIds: ['labour_force', 'unemployment', 'participation'],
    chartId: 'lab', chartTitle: 'Workers and joblessness', chartSub: 'Labour force (millions) and unemployment rate (%), 2019–2024', chartSeries: ['labour_force', 'unemployment'],
    tableIds: ['labour_force', 'unemployment', 'participation'],
    insight: '<strong>More people working, fewer people overall.</strong> The participation rate reached 63.4% of people aged 15 and over in 2024. With the population shrinking, employers increasingly compete for a smaller pool of workers.',
  });
}

function viewHealth() {
  return sectionPage({
    eyebrow: 'Health', title: 'Health',
    intro: 'Japan has the longest life expectancy in the world and universal health coverage. Health spending is about 11% of GDP, and the system is adapting to a population in which almost a third are over 65.',
    kpiIds: ['life_expectancy', 'physicians', 'health_spend'],
    chartId: 'hea', chartTitle: 'Longevity and health spending', chartSub: 'Life expectancy (years) and health spending (% of GDP), 2019–2024', chartSeries: ['life_expectancy', 'health_spend'],
    tableIds: ['life_expectancy', 'physicians', 'health_spend', 'over65'],
    insight: '<strong>Long lives, rising care needs.</strong> Life expectancy of 84.1 years leads the world. With 2.7 physicians per 1,000 people and an ageing population, demand for long-term care is the fastest-growing part of the system.',
  });
}

function viewEducation() {
  return sectionPage({
    eyebrow: 'Education', title: 'Education',
    intro: 'Schooling is near-universal and Japanese 15-year-olds score among the best in the world in maths. More than half of high-school graduates now go on to university, and the school-age population is shrinking with the birth rate.',
    kpiIds: ['enrolment', 'pisa'],
    chartId: 'edu', chartTitle: 'University entry and maths scores', chartSub: 'University enrolment rate (%) and PISA maths score, 2019–2024', chartSeries: ['enrolment', 'pisa'],
    tableIds: ['enrolment', 'pisa'],
    insight: '<strong>High achievement, fewer pupils.</strong> Japan scored 536 in PISA maths in 2022, well above the OECD average of 472. At the same time, the number of children entering primary school falls every year as births decline.',
  });
}

function viewEnvironment() {
  return sectionPage({
    eyebrow: 'Environment & energy', title: 'Environment & energy',
    intro: 'Japan imports almost all of its fossil fuels, so energy security shapes climate policy. Emissions have fallen from their post-Fukushima peak, renewables now supply nearly a quarter of electricity, and the government targets net zero by 2050.',
    kpiIds: ['co2', 'renewables', 'energy_import'],
    chartId: 'env', chartTitle: 'Emissions and renewables', chartSub: 'Energy-related CO2 (million tonnes) and renewables share of electricity (%), 2019–2024', chartSeries: ['co2', 'renewables'],
    tableIds: ['co2', 'renewables', 'energy_import'],
    insight: '<strong>Emissions down, renewables up.</strong> Energy-related CO2 fell to about 1,010 million tonnes in 2024, while renewables reached 23.2% of electricity. Energy self-sufficiency remains low at 13.4% — most fuel is still imported.',
  });
}

/* ---------------- regions view ---------------- */

let regionQuery = '';
let regionFilter = 'all';

function regionsRows() {
  let rows = REGIONS.map((r) => ({ ...r, density: r.population * 1e6 / r.area }));
  if (regionFilter !== 'all') rows = rows.filter((r) => r.name === regionFilter);
  if (regionQuery) {
    const q = regionQuery.toLowerCase();
    rows = rows.filter((r) => r.name.toLowerCase().includes(q) || r.capital.toLowerCase().includes(q));
  }
  const st = sortState.regions || { key: 'population', dir: 'desc' };
  return sortRows(rows, st.key, st.dir);
}

function prefectureRows() {
  let rows = [...PREFECTURES];
  if (regionQuery) {
    const q = regionQuery.toLowerCase();
    rows = rows.filter((p) => p.name.toLowerCase().includes(q) || p.region.toLowerCase().includes(q));
  }
  if (regionFilter !== 'all') rows = rows.filter((p) => p.region === regionFilter);
  const st = sortState.prefectures || { key: 'population', dir: 'desc' };
  return sortRows(rows, st.key, st.dir);
}

function viewRegions() {
  const rRows = regionsRows();
  const pRows = prefectureRows();
  const regionOptions = ['all', ...REGIONS.map((r) => r.name)]
    .map((n) => `<option value="${esc(n)}"${n === regionFilter ? ' selected' : ''}>${n === 'all' ? 'All regions' : esc(n)}</option>`).join('');
  const maxPop = Math.max(...REGIONS.map((r) => r.population));
  return `
  <div class="page-head"><p class="eyebrow">Regions</p><h1>Regions of Japan</h1>
  <p>Japan is divided into 47 prefectures, grouped here into eight regions. Kanto — greater Tokyo — holds more than
  a third of the population on less than a tenth of the land. Use the search and filters, and click any column header to sort.</p></div>
  <div class="toolbar">
    <label for="region-search">Search</label>
    <input type="search" id="region-search" placeholder="Region, prefecture or capital…" value="${esc(regionQuery)}" aria-label="Search regions and prefectures">
    <label for="region-filter">Region</label>
    <select id="region-filter" aria-label="Filter by region">${regionOptions}</select>
    <span class="spacer"></span>
    <span class="hint">${rRows.length} of ${REGIONS.length} regions · ${pRows.length} of ${PREFECTURES.length} prefectures shown</span>
  </div>
  <div class="grid two">
    <section class="card">
      <h2>Population by region, 2024</h2>
      <p class="card-sub">Millions of people. Kanto alone is larger than most countries.</p>
      ${REGIONS.map((r) => `<div class="bar-row"><span class="bar-label">${esc(r.name)}</span>
        <span class="bar-track"><span class="bar-fill${r.name === 'Kanto' ? ' red' : ''}" style="display:block;width:${(r.population / maxPop * 100).toFixed(1)}%"></span></span>
        <span class="bar-value num">${fmt(r.population, 1)}M</span></div>`).join('')}
    </section>
    <section class="card">
      <h2>Oldest regions</h2>
      <p class="card-sub">Share of residents aged 65 and over, 2024. Rural regions age fastest.</p>
      ${[...REGIONS].sort((a, b) => b.over65 - a.over65).slice(0, 5).map((r) => `<div class="bar-row"><span class="bar-label">${esc(r.name)}</span>
        <span class="bar-track"><span class="bar-fill red" style="display:block;width:${(r.over65 / 40 * 100).toFixed(1)}%"></span></span>
        <span class="bar-value num">${fmt(r.over65, 1)}%</span></div>`).join('')}
      <p class="small muted" style="margin:12px 0 0">Shikoku (34.1%) and Tohoku (33.6%) are the oldest regions; Kanto (26.9%) is the youngest, pulled down by Tokyo's working-age population.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Regions table</h2>
    <p class="card-sub">Click a column header to sort. Population and area are 2024 estimates.</p>
    <div class="table-scroll"><table class="data" id="regions-table">
      <thead><tr>
        ${sortHeader('regions', 'name', 'Region', false)}
        ${sortHeader('regions', 'capital', 'Largest city', false)}
        ${sortHeader('regions', 'prefectures', 'Prefectures')}
        ${sortHeader('regions', 'population', 'Population (M)')}
        ${sortHeader('regions', 'area', 'Area (km²)')}
        ${sortHeader('regions', 'density', 'Density (/km²)')}
        ${sortHeader('regions', 'gdpShare', 'GDP share (%)')}
        ${sortHeader('regions', 'over65', 'Aged 65+ (%)')}
      </tr></thead>
      <tbody>${rRows.length ? rRows.map((r) => `<tr>
        <td><strong>${esc(r.name)}</strong></td><td>${esc(r.capital)}</td>
        <td class="num">${r.prefectures}</td><td class="num">${fmt(r.population, 1)}</td>
        <td class="num">${fmtInt(r.area)}</td><td class="num">${fmtInt(r.density)}</td>
        <td class="num">${fmt(r.gdpShare, 1)}</td><td class="num">${fmt(r.over65, 1)}</td></tr>`).join('')
        : '<tr><td colspan="8" class="empty">No regions match your search.</td></tr>'}</tbody>
    </table></div>
  </section>
  <section class="card" style="margin-top:16px">
    <h2>Largest prefectures</h2>
    <p class="card-sub">The ten most populous prefectures, 2024 estimates. Sortable too.</p>
    <div class="table-scroll"><table class="data" id="prefectures-table">
      <thead><tr>
        ${sortHeader('prefectures', 'name', 'Prefecture', false)}
        ${sortHeader('prefectures', 'region', 'Region', false)}
        ${sortHeader('prefectures', 'population', 'Population (M)')}
        ${sortHeader('prefectures', 'density', 'Density (/km²)')}
        ${sortHeader('prefectures', 'over65', 'Aged 65+ (%)')}
      </tr></thead>
      <tbody>${pRows.length ? pRows.map((p) => `<tr>
        <td><strong>${esc(p.name)}</strong></td><td>${esc(p.region)}</td>
        <td class="num">${fmt(p.population, 1)}</td><td class="num">${fmtInt(p.density)}</td><td class="num">${fmt(p.over65, 1)}</td></tr>`).join('')
        : '<tr><td colspan="5" class="empty">No prefectures match your search.</td></tr>'}</tbody>
    </table></div>
  </section>
  <div style="margin-top:16px">${sourcesBlock()}</div>`;
}

/* ---------------- router ---------------- */

const VIEWS = {
  overview: viewOverview, population: viewPopulation, economy: viewEconomy,
  labour: viewLabour, health: viewHealth, education: viewEducation,
  environment: viewEnvironment, regions: viewRegions,
};

function currentRoute() {
  const m = location.hash.match(/^#\/([a-z]+)/);
  return m && VIEWS[m[1]] ? m[1] : 'overview';
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === route));
  app.innerHTML = VIEWS[route]();
  const ys = document.getElementById('year-select');
  if (ys) ys.addEventListener('change', () => { year = Number(ys.value); render(); });
  const rs = document.getElementById('region-search');
  if (rs) {
    rs.addEventListener('input', () => { regionQuery = rs.value; render(); const again = document.getElementById('region-search'); again.focus(); again.setSelectionRange(again.value.length, again.value.length); });
  }
  const rf = document.getElementById('region-filter');
  if (rf) rf.addEventListener('change', () => { regionFilter = rf.value; render(); });
  renderCharts();
  document.title = route === 'overview' ? 'Japan in Numbers — National Statistics' : `${route[0].toUpperCase() + route.slice(1)} | Japan in Numbers`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

app.addEventListener('click', (e) => {
  const seg = e.target.closest('[data-chart]');
  if (seg) {
    chartMode[seg.dataset.chart] = seg.dataset.mode;
    render();
    return;
  }
  const th = e.target.closest('[data-sort-table]');
  if (th) {
    const t = th.dataset.sortTable, k = th.dataset.sortKey;
    const st = sortState[t] || {};
    sortState[t] = { key: k, dir: st.key === k && st.dir === 'asc' ? 'desc' : 'asc' };
    render();
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => { if (document.querySelector('canvas[data-series]')) renderCharts(); });
render();
