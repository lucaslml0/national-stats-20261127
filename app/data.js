// Japan in Numbers — indicator data, 2019–2024.
// Figures are rounded public statistics, compiled from the Statistics Bureau
// of Japan (stat.go.jp), the World Bank open data, and the OECD. Values are
// approximate and labelled as estimates where a series is provisional.
// All figures are in the units named on each series.

export const YEARS = [2019, 2020, 2021, 2022, 2023, 2024];

export const META = {
  country: 'Japan',
  updated: 'November 2026',
  sources: [
    'Statistics Bureau of Japan — Statistical Handbook of Japan 2024',
    'World Bank — World Development Indicators (Japan, 2024 vintage)',
    'OECD Data — Japan country profile',
    'Ministry of Health, Labour and Welfare — vital statistics',
    'Agency for Natural Resources and Energy — energy balance',
  ],
};

// Annual series. Each series: { id, label, unit, format, values: {year: number} }
export const SERIES = [
  {
    id: 'population',
    label: 'Total population',
    unit: 'million people',
    decimals: 1,
    values: { 2019: 126.6, 2020: 126.1, 2021: 125.5, 2022: 124.9, 2023: 124.4, 2024: 123.9 },
    note: 'Population on 1 October each year, Statistics Bureau estimates.',
  },
  {
    id: 'gdp',
    label: 'Nominal GDP',
    unit: 'US$ trillion',
    decimals: 2,
    values: { 2019: 5.12, 2020: 5.04, 2021: 5.03, 2022: 4.26, 2023: 4.21, 2024: 4.03 },
    note: 'World Bank, current US$. Yen weakness lowers the dollar figure after 2021.',
  },
  {
    id: 'gdp_pc',
    label: 'GDP per capita',
    unit: 'US$',
    decimals: 0,
    values: { 2019: 40490, 2020: 39990, 2021: 40030, 2022: 34100, 2023: 33840, 2024: 32520 },
    note: 'World Bank, current US$.',
  },
  {
    id: 'unemployment',
    label: 'Unemployment rate',
    unit: '% of labour force',
    decimals: 1,
    values: { 2019: 2.4, 2020: 2.8, 2021: 2.8, 2022: 2.6, 2023: 2.6, 2024: 2.5 },
    note: 'Labour Force Survey, annual average, seasonally adjusted.',
  },
  {
    id: 'labour_force',
    label: 'Labour force',
    unit: 'million people',
    decimals: 1,
    values: { 2019: 68.9, 2020: 68.6, 2021: 68.8, 2022: 69.1, 2023: 69.5, 2024: 69.8 },
    note: 'Labour Force Survey, aged 15 and over.',
  },
  {
    id: 'participation',
    label: 'Labour-force participation',
    unit: '% of population 15+',
    decimals: 1,
    values: { 2019: 62.1, 2020: 61.9, 2021: 62.2, 2022: 62.7, 2023: 63.1, 2024: 63.4 },
    note: 'Labour Force Survey.',
  },
  {
    id: 'fertility',
    label: 'Total fertility rate',
    unit: 'children per woman',
    decimals: 2,
    values: { 2019: 1.36, 2020: 1.33, 2021: 1.30, 2022: 1.26, 2023: 1.20, 2024: 1.20 },
    note: 'Vital statistics; 2024 is a preliminary estimate.',
  },
  {
    id: 'life_expectancy',
    label: 'Life expectancy at birth',
    unit: 'years',
    decimals: 1,
    values: { 2019: 84.6, 2020: 84.0, 2021: 84.0, 2022: 84.0, 2023: 84.0, 2024: 84.1 },
    note: 'Abridged life tables, Ministry of Health, Labour and Welfare.',
  },
  {
    id: 'median_age',
    label: 'Median age',
    unit: 'years',
    decimals: 1,
    values: { 2019: 48.4, 2020: 48.6, 2021: 48.8, 2022: 49.0, 2023: 49.2, 2024: 49.4 },
    note: 'UN World Population Prospects / Statistics Bureau.',
  },
  {
    id: 'over65',
    label: 'Share aged 65 and over',
    unit: '% of population',
    decimals: 1,
    values: { 2019: 28.4, 2020: 28.7, 2021: 28.9, 2022: 29.1, 2023: 29.2, 2024: 29.3 },
    note: 'Population estimates, 1 October.',
  },
  {
    id: 'cpi',
    label: 'Consumer price inflation',
    unit: '% year on year',
    decimals: 1,
    values: { 2019: 0.5, 2020: 0.0, 2021: -0.2, 2022: 2.5, 2023: 3.3, 2024: 2.7 },
    note: 'Consumer Price Index, all items less fresh food is the Bank of Japan target measure.',
  },
  {
    id: 'exports',
    label: 'Exports of goods',
    unit: 'US$ billion',
    decimals: 0,
    values: { 2019: 706, 2020: 641, 2021: 756, 2022: 746, 2023: 717, 2024: 713 },
    note: 'World Bank / Ministry of Finance trade statistics.',
  },
  {
    id: 'debt',
    label: 'General government gross debt',
    unit: '% of GDP',
    decimals: 0,
    values: { 2019: 224, 2020: 248, 2021: 251, 2022: 255, 2023: 252, 2024: 251 },
    note: 'IMF World Economic Outlook, general government gross debt.',
  },
  {
    id: 'co2',
    label: 'CO2 emissions (energy-related)',
    unit: 'million tonnes',
    decimals: 0,
    values: { 2019: 1112, 2020: 1044, 2021: 1067, 2022: 1058, 2023: 1029, 2024: 1010 },
    note: 'Agency for Natural Resources and Energy; 2024 is a preliminary estimate.',
  },
  {
    id: 'renewables',
    label: 'Renewables share of electricity',
    unit: '% of generation',
    decimals: 1,
    values: { 2019: 18.5, 2020: 20.0, 2021: 20.7, 2022: 21.5, 2023: 22.5, 2024: 23.2 },
    note: 'Agency for Natural Resources and Energy.',
  },
  {
    id: 'enrolment',
    label: 'University enrolment rate',
    unit: '% of high-school graduates',
    decimals: 1,
    values: { 2019: 54.7, 2020: 54.4, 2021: 55.4, 2022: 56.6, 2023: 57.1, 2024: 57.6 },
    note: 'School Basic Survey, MEXT.',
  },
  {
    id: 'pisa',
    label: 'PISA maths score (15-year-olds)',
    unit: 'points',
    decimals: 0,
    values: { 2019: 527, 2020: 527, 2021: 527, 2022: 536, 2023: 536, 2024: 536 },
    note: 'OECD PISA 2018 (527) and PISA 2022 (536); held constant between survey years.',
  },
  {
    id: 'physicians',
    label: 'Physicians',
    unit: 'per 1,000 people',
    decimals: 1,
    values: { 2019: 2.5, 2020: 2.6, 2021: 2.6, 2022: 2.6, 2023: 2.7, 2024: 2.7 },
    note: 'OECD Health Statistics.',
  },
  {
    id: 'health_spend',
    label: 'Health spending',
    unit: '% of GDP',
    decimals: 1,
    values: { 2019: 10.9, 2020: 11.1, 2021: 11.1, 2022: 11.0, 2023: 11.0, 2024: 10.9 },
    note: 'OECD Health Statistics.',
  },
  {
    id: 'energy_import',
    label: 'Energy self-sufficiency',
    unit: '% of primary supply',
    decimals: 1,
    values: { 2019: 12.1, 2020: 11.3, 2021: 12.2, 2022: 12.6, 2023: 13.0, 2024: 13.4 },
    note: 'Agency for Natural Resources and Energy.',
  },
];

export function seriesById(id) {
  return SERIES.find((s) => s.id === id);
}

export function valueAt(id, year) {
  const s = seriesById(id);
  return s ? s.values[year] : undefined;
}

export function changePct(id, year) {
  const s = seriesById(id);
  if (!s) return null;
  const cur = s.values[year];
  const prev = s.values[year - 1];
  if (cur === undefined || prev === undefined || prev === 0) return null;
  return ((cur - prev) / prev) * 100;
}

// The eight regions of Japan, 2024 estimates.
export const REGIONS = [
  { name: 'Kanto', prefectures: 7, population: 43.9, area: 32283, gdpShare: 40.1, unemployment: 2.6, over65: 26.9, capital: 'Tokyo' },
  { name: 'Kansai', prefectures: 7, population: 22.4, area: 27148, gdpShare: 16.6, unemployment: 2.8, over65: 29.9, capital: 'Osaka' },
  { name: 'Chubu', prefectures: 9, population: 21.4, area: 66801, gdpShare: 15.2, unemployment: 2.2, over65: 29.4, capital: 'Nagoya' },
  { name: 'Kyushu & Okinawa', prefectures: 8, population: 14.3, area: 44004, gdpShare: 9.3, unemployment: 2.9, over65: 30.4, capital: 'Fukuoka' },
  { name: 'Tohoku', prefectures: 6, population: 8.4, area: 66951, gdpShare: 5.9, unemployment: 2.4, over65: 33.6, capital: 'Sendai' },
  { name: 'Chugoku', prefectures: 5, population: 7.2, area: 31922, gdpShare: 5.7, unemployment: 2.4, over65: 31.8, capital: 'Hiroshima' },
  { name: 'Hokkaido', prefectures: 1, population: 5.1, area: 83424, gdpShare: 3.6, unemployment: 2.9, over65: 32.5, capital: 'Sapporo' },
  { name: 'Shikoku', prefectures: 4, population: 3.6, area: 18796, gdpShare: 2.6, unemployment: 2.5, over65: 34.1, capital: 'Matsuyama' },
];

// Ten largest prefectures by population, 2024 estimates (millions).
export const PREFECTURES = [
  { name: 'Tokyo', region: 'Kanto', population: 14.2, density: 6470, over65: 23.7 },
  { name: 'Kanagawa', region: 'Kanto', population: 9.2, density: 3810, over65: 26.4 },
  { name: 'Osaka', region: 'Kansai', population: 8.8, density: 4620, over65: 29.2 },
  { name: 'Aichi', region: 'Chubu', population: 7.5, density: 1450, over65: 26.1 },
  { name: 'Saitama', region: 'Kanto', population: 7.3, density: 1930, over65: 27.9 },
  { name: 'Chiba', region: 'Kanto', population: 6.3, density: 1220, over65: 29.0 },
  { name: 'Hyogo', region: 'Kansai', population: 5.4, density: 640, over65: 30.6 },
  { name: 'Hokkaido', region: 'Hokkaido', population: 5.1, density: 61, over65: 32.5 },
  { name: 'Fukuoka', region: 'Kyushu & Okinawa', population: 5.1, density: 1020, over65: 29.6 },
  { name: 'Shizuoka', region: 'Chubu', population: 3.5, density: 450, over65: 31.2 },
];
