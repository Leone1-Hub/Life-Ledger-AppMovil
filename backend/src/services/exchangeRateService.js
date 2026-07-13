const jsonRepository = require('../repositories/jsonRepository');
const { DATA_FILES } = require('../config/constants');
const { nowIso } = require('../utils/dateUtils');

const PRIMARY_URL = 'https://api.frankfurter.dev/v2/rates?base=USD&quotes=PEN';
const FALLBACK_URL = 'https://open.er-api.com/v6/latest/USD';
const FILE = DATA_FILES.exchangeRates;

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function parseFrankfurter(data) {
  const rate = data?.rates?.PEN;
  if (!rate) return null;
  return { rate: Number(rate), date: data.date || nowIso().slice(0, 10) };
}

function parseFallback(data) {
  const rate = data?.rates?.PEN;
  if (!rate) return null;
  const date = data?.time_last_update_unix
    ? new Date(data.time_last_update_unix * 1000).toISOString().slice(0, 10)
    : nowIso().slice(0, 10);
  return { rate: Number(rate), date };
}

async function getCached() {
  const all = await jsonRepository.readAll(FILE);
  return all.length ? all[all.length - 1] : null;
}

async function saveRate(rateData) {
  const all = await jsonRepository.readAll(FILE);
  all.push({ ...rateData, savedAt: nowIso() });
  const trimmed = all.slice(-30);
  await jsonRepository.writeAll(FILE, trimmed);
}

async function getUsdPenRate() {
  const primary = parseFrankfurter(await fetchJson(PRIMARY_URL));
  if (primary) {
    const result = { base: 'USD', quote: 'PEN', ...primary, source: 'Frankfurter', cached: false };
    await saveRate(result);
    return result;
  }
  const fallback = parseFallback(await fetchJson(FALLBACK_URL));
  if (fallback) {
    const result = { base: 'USD', quote: 'PEN', ...fallback, source: 'ExchangeRate-API', cached: false };
    await saveRate(result);
    return result;
  }
  const cached = await getCached();
  if (cached) {
    return {
      base: 'USD',
      quote: 'PEN',
      rate: Number(cached.rate),
      date: cached.date,
      source: cached.source || 'Cached',
      cached: true,
    };
  }
  return null;
}

module.exports = { getUsdPenRate };
