// services/audioPlayer.js
//
// WHAT: One shared <audio> element that plays live radio streams and
//       publishes its state to the store.
// STATES: idle | loading | playing | paused | error

import { store, setStatus } from '../core/state.js';
import { registerClick } from '../data/radioBrowserService.js';

const audio = new Audio();
audio.preload = 'none';

function setPlayer(patch) {
  store.set({ player: { ...store.get().player, ...patch } });
}

audio.addEventListener('playing', () => setPlayer({ state: 'playing' }));
audio.addEventListener('waiting', () => {
  if (store.get().player.state === 'playing') setPlayer({ state: 'loading' });
});
audio.addEventListener('error', () => {
  if (!audio.getAttribute('src')) return; // we just stopped it ourselves
  const { station } = store.get().player;
  setPlayer({ state: 'error' });
  setStatus('error', `${station ? station.name : 'Station'} is unavailable — try another`);
});

function setupMediaSession(station) {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: station.name,
      artist: [station.state, station.country].filter(Boolean).join(', '),
      album: 'Earth View Radio',
    });
    navigator.mediaSession.setActionHandler('play', () => resume());
    navigator.mediaSession.setActionHandler('pause', () => pause());
    navigator.mediaSession.setActionHandler('stop', () => stop());
  } catch { /* optional feature */ }
}

function startStream(station) {
  audio.src = station.url; // reloading = jump back to "live"
  setPlayer({ station, state: 'loading' });
  audio.play().catch((err) => {
    if (err.name === 'AbortError') return; // superseded by another station
    setPlayer({ state: 'error' });
    setStatus('error', `Can't play ${station.name}: ${err.message}`);
  });
}

export function play(station) {
  startStream(station);
  setupMediaSession(station);
  registerClick(station.id);
}

export function pause() {
  audio.pause();
  if (store.get().player.station) setPlayer({ state: 'paused' });
}

export function resume() {
  const { station } = store.get().player;
  if (station) startStream(station);
}

export function stop() {
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  store.set({ player: { station: null, state: 'idle' } });
}
