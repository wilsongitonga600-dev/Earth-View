// ui/toolbar.js — right-side quick actions: random station, favourites, search.
import { playRandom, openFavorites, openSearch } from '../services/radioController.js';

const ICONS = {
  random: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/></svg>',
  favorites: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>',
};

export function mountToolbar() {
  const root = document.getElementById('toolbar');
  const actions = [
    [ICONS.random, 'Random station', playRandom],
    [ICONS.favorites, 'Favorites', openFavorites],
    [ICONS.search, 'Search stations', openSearch],
  ];
  for (const [icon, label, handler] of actions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tool-btn';
    btn.innerHTML = icon;
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.addEventListener('click', handler);
    root.appendChild(btn);
  }
}
