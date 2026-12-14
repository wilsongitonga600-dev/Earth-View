// ui/nowPlaying.js — top bar showing the current station with controls.
import { store } from '../core/state.js';
import { el } from './dom.js';
import { ICONS } from './icons.js';
import {
  togglePause, stopPlayback, toggleFavorite, isFavorite,
} from '../services/radioController.js';

const STATE_TEXT = {
  loading: 'Connecting…',
  playing: 'Live',
  paused: 'Paused',
  error: 'Unavailable',
};

export function mountNowPlaying() {
  const root = document.getElementById('nowPlaying');

  store.subscribe(({ player, favorites }) => {
    const { station, state } = player;
    root.hidden = !station;
    root.replaceChildren();
    if (!station) return;
    void favorites; // re-render when favourites change so the star updates

    const info = el('div', 'np-info');
    info.append(
      el('div', 'np-name', station.name),
      el('div', 'np-sub', [STATE_TEXT[state], station.country].filter(Boolean).join(' · ')),
    );
    root.dataset.state = state;

    const mk = (label, icon, handler) => {
      const b = el('button', 'np-btn');
      b.innerHTML = icon;
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.addEventListener('click', handler);
      return b;
    };
    root.append(
      info,
      mk(state === 'paused' || state === 'error' ? 'Play' : 'Pause',
        state === 'paused' || state === 'error' ? ICONS.play : ICONS.pause, togglePause),
      mk('Favorite', isFavorite(station.id) ? ICONS.starFilled : ICONS.star, () => toggleFavorite(station)),
      mk('Stop', ICONS.stop, stopPlayback),
    );
  });
}
