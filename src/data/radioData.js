// data/radioData.js
//
// WHAT: The in-memory station database (stations, places, search).
// WHY:  One place that owns the loaded data, so the layer, the UI and
//       the controller all query the same thing without passing it around.

import { normalizeStation, groupIntoPlaces } from './stationNormalizer.js';

let stations = [];
let byId = new Map();
let places = new Map();

export function loadStations(rawList) {
  byId = new Map();
  for (const raw of rawList) {
    const st = normalizeStation(raw);
    if (st && !byId.has(st.id)) byId.set(st.id, st);
  }
  stations = [...byId.values()];
  places = groupIntoPlaces(stations);
  return { stations: stations.length, places: places.size };
}

export const isLoaded = () => stations.length > 0;
export const getPlaces = () => [...places.values()];
export const getPlace = (id) => places.get(id);
export const getStation = (id) => byId.get(id);

export function randomStation() {
  return stations.length ? stations[Math.floor(Math.random() * stations.length)] : null;
}

export function searchStations(query, limit = 40) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const out = [];
  for (const st of stations) { // already ordered by popularity from the API
    const hay = `${st.name} ${st.country} ${st.state} ${st.tags.join(' ')}`.toLowerCase();
    if (hay.includes(q)) {
      out.push(st);
      if (out.length >= limit) break;
    }
  }
  return out;
}
