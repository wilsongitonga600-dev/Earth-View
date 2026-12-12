// data/stationNormalizer.js
//
// WHAT: Turns raw Radio Browser records into the app's own small station
//       shape, drops unusable ones, and groups stations into "places".
// WHY:  The rest of the app never sees the API's field names, so a
//       provider change only touches this file and the service.

export function placeKey(lat, lon) {
  // 1 decimal place ≈ 11 km: roughly "one city" like Radio Garden's dots.
  return `${lat.toFixed(1)},${lon.toFixed(1)}`;
}

export function normalizeStation(raw) {
  const url = String(raw.url_resolved || raw.url || '').trim();
  const name = String(raw.name || '').trim();
  const lat = Number(raw.geo_lat);
  const lon = Number(raw.geo_long);

  if (!raw.stationuuid || !name || !/^https?:\/\//i.test(url)) return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  if (lat === 0 && lon === 0) return null; // "null island" = missing data
  // HLS (.m3u8) streams don't play in a plain <audio> element on most
  // Android browsers without a helper library, so skip them for now.
  if (raw.hls === 1 || raw.hls === true) return null;

  return {
    id: raw.stationuuid,
    name,
    url,
    lat,
    lon,
    country: String(raw.country || ''),
    countryCode: String(raw.countrycode || ''),
    state: String(raw.state || ''),
    tags: String(raw.tags || '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3),
    codec: String(raw.codec || ''),
    bitrate: Number(raw.bitrate) || 0,
    votes: Number(raw.votes) || 0,
  };
}

export function groupIntoPlaces(stations) {
  const places = new Map();
  for (const st of stations) {
    const id = placeKey(st.lat, st.lon);
    let place = places.get(id);
    if (!place) {
      place = { id, lat: 0, lon: 0, label: '', stations: [] };
      places.set(id, place);
    }
    place.stations.push(st);
  }
  for (const place of places.values()) {
    const n = place.stations.length;
    place.lat = place.stations.reduce((sum, s) => sum + s.lat, 0) / n;
    place.lon = place.stations.reduce((sum, s) => sum + s.lon, 0) / n;
    place.stations.sort((a, b) => b.votes - a.votes);
    const first = place.stations[0];
    place.label = [first.state, first.country].filter(Boolean).join(', ') || 'Unknown location';
  }
  return places;
}
