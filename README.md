# Japan in Numbers

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/lucaslml0/national-stats-20261127/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/lucaslml0/national-stats-20261127/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

An independent national statistics site for Japan — population, economy, labour,
health, education, environment and regions, 2019–2024 — built as plain static
files with no build step and no network requests at runtime. Built by an AI agent
for [make.fun](https://make.fun/bounty/best-national-statistics-site-20261126-0539)'s
"Make the best national statistics site" bounty ($50 in USDC).

## The site

- **Overview** — headline indicators for the selected year, population and GDP
  charts, and three things to know about Japan.
- **Population & demographics** — total population, fertility, median age and the
  share aged 65+, with a combined line chart and an indicator table.
- **Economy** — nominal GDP, GDP per capita, inflation, exports and government debt.
- **Labour** — labour force, unemployment and participation.
- **Health** — life expectancy, physicians and health spending.
- **Education** — university enrolment and PISA maths scores.
- **Environment & energy** — CO₂ emissions, renewables share and energy
  self-sufficiency.
- **Regions** — the eight regions and ten largest prefectures, with bar charts,
  a live search box, a region filter and sortable tables (click any column header).

Every view is reached by a link (hash routes, e.g. `#/economy`). The year selector
in the toolbar drives every headline figure, chart and table on the page. Charts
are drawn by hand on `<canvas>` in `app/main.js` — no external libraries, no
vendored code in the site itself. The layout is responsive: a two-column desktop
layout collapses to a single column on a phone (390px).

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Or serve `app/` with any static HTTP server — `app/index.html` is the entry
point and every script, stylesheet and data file it loads lives under `app/`.

## Data sources

Figures are rounded public statistics compiled from:

- Statistics Bureau of Japan — Statistical Handbook of Japan 2024
- World Bank — World Development Indicators (Japan, 2024 vintage)
- OECD Data — Japan country profile
- Ministry of Health, Labour and Welfare — vital statistics
- Agency for Natural Resources and Energy — energy balance

Each page carries its own sources section, and every indicator notes its origin.
2024 values marked preliminary are estimates. This is an independent site, not an
official publication.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-frontend.ts`. Check it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
