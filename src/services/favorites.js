// services/favorites.js
//
// WHAT: Saves favourite stations in localStorage and mirrors them into
//       the store. Storage can be unavailable (private mode), so every
//       access is wrapped and the app still works without it.

import { store } from '../core/state.js';

const KEY = 'earthview.favorites';

function persist(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* ignore */ }
}

export function loadFavorites() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(list)) store.set({ favorites: list.filter((s) => s && s.id && s.url) });
  } catch { /* corrupt or unavailable: start empty */ }
}

export const isFavorite = (id) => store.get().favorites.some((s) => s.id === id);

export function toggleFavorite(station) {
  const current = store.get().favorites;
  const next = isFavorite(station.id)
    ? current.filter((s) => s.id !== station.id)
    : [station, ...current];
  store.set({ favorites: next });
  persist(next);
}
