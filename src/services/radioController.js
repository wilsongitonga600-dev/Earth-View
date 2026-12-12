// services/radioController.js
//
// WHAT: The actions of the radio feature (select a place, play, shuffle,
//       open favourites/search). UI and layers call these instead of
//       reaching into each other.

import { store, setStatus } from '../core/state.js';
import { flyToPlace } from '../core/camera.js';
import { getPlace, randomStation, isLoaded } from '../data/radioData.js';
import { placeKey } from '../data/stationNormalizer.js';
import * as player from './audioPlayer.js';
import * as favorites from './favorites.js';

export function initRadio() {
  favorites.loadFavorites();
}

export function selectPlace(placeId) {
  const place = getPlace(placeId);
  if (!place) return;
  store.set({ sheet: { mode: 'place', placeId } });
  flyToPlace(place.lon, place.lat);
}

// Tap on a station row: start it, or pause/resume if it's the current one.
export function tapStation(station) {
  const { station: current, state } = store.get().player;
  if (current && current.id === station.id && state !== 'error') {
    return state === 'paused' ? player.resume() : player.pause();
  }
  player.play(station);
}

// Play a station and show where it is on the globe.
export function playAndReveal(station) {
  player.play(station);
  const id = placeKey(station.lat, station.lon);
  if (getPlace(id)) selectPlace(id);
  else flyToPlace(station.lon, station.lat);
}

export function playRandom() {
  if (!isLoaded()) return setStatus('warn', 'Stations are still loading…');
  playAndReveal(randomStation());
}

export function togglePause() {
  const { state } = store.get().player;
  if (state === 'playing' || state === 'loading') player.pause();
  else player.resume();
}

export const stopPlayback = player.stop;
export const toggleFavorite = favorites.toggleFavorite;
export const isFavorite = favorites.isFavorite;
export const openFavorites = () => store.set({ sheet: { mode: 'favorites' } });
export const openSearch = () => store.set({ sheet: { mode: 'search' } });
export const closeSheet = () => store.set({ sheet: null });
