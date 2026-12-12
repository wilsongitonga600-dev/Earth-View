// data/radioBrowserService.js
//
// WHAT: Talks to the Radio Browser API (https://api.radio-browser.info),
//       a free, open, keyless, community-run radio station directory.
// WHY:  Raw network access lives here only. Everything else gets
//       normalized data from the normalizer.
//
// The API is a pool of mirrors that may come and go, so we discover the
// current list from the pool's /json/servers endpoint, shuffle it, and
// fall back to the next mirror when one fails (as the API docs advise).

const DISCOVERY_URL = 'https://all.api.radio-browser.info/json/servers';
const FALLBACK_SERVERS = [
  'https://de1.api.radio-browser.info',
  'https://de2.api.radio-browser.info',
  'https://fi1.api.radio-browser.info',
  'https://nl1.api.radio-browser.info',
];

let serversPromise = null;

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function discoverServers() {
  try {
    const res = await fetchWithTimeout(DISCOVERY_URL, 6000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const names = (await res.json()).map((s) => s.name).filter(Boolean);
    const urls = [...new Set(names)].map((n) => `https://${n}`);
    if (urls.length) return shuffle(urls);
  } catch (err) {
    console.warn('Radio Browser server discovery failed, using fallback list:', err.message);
  }
  return shuffle(FALLBACK_SERVERS);
}

function getServers() {
  serversPromise ??= discoverServers();
  return serversPromise;
}

async function getJson(path, timeoutMs = 25000) {
  const servers = await getServers();
  let lastError;
  for (const base of servers) {
    try {
      const res = await fetchWithTimeout(base + path, timeoutMs);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastError = err;
      console.warn(`Radio Browser mirror ${base} failed:`, err.message);
    }
  }
  throw new Error(`Radio Browser unreachable (${lastError?.message || 'no servers'})`);
}

// Stations that have map coordinates, most-clicked first.
export function fetchGeoStations({ limit = 4000 } = {}) {
  const params = new URLSearchParams({
    has_geo_info: 'true',
    hidebroken: 'true',
    order: 'clickcount',
    reverse: 'true',
    limit: String(limit),
  });
  return getJson(`/json/stations/search?${params}`);
}

// The API asks apps to report every listen: it marks stations as popular
// and keeps the shared database useful. Fire-and-forget; never blocks audio.
export async function registerClick(stationUuid) {
  try {
    const servers = await getServers();
    await fetchWithTimeout(`${servers[0]}/json/url/${encodeURIComponent(stationUuid)}`, 8000);
  } catch {
    /* non-critical */
  }
}
