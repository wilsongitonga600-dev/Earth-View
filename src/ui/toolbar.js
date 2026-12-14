// ui/toolbar.js — right-side quick actions: random station, favourites, search.
import { playRandom, openFavorites, openSearch } from '../services/radioController.js';
import { ICONS } from './icons.js';

export function mountToolbar() {
  const root = document.getElementById('toolbar');
  const actions = [
    [ICONS.shuffle, 'Random station', playRandom],
    [ICONS.star, 'Favorites', openFavorites],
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
