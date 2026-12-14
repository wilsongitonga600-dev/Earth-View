// ui/stationSheet.js
//
// WHAT: Bottom sheet listing stations for the tapped place, the
//       favourites, or search results.
// NOTE: The sheet's frame (header, search box, list) is built once.
//       Only the list is re-rendered, so typing in the search box is
//       never interrupted by unrelated state changes.

import { store } from '../core/state.js';
import { getPlace, searchStations } from '../data/radioData.js';
import { el } from './dom.js';
import { ICONS } from './icons.js';
import {
  tapStation, toggleFavorite, isFavorite, closeSheet, playAndReveal,
} from '../services/radioController.js';

const MAX_ROWS = 100;

export function mountStationSheet() {
  const root = document.getElementById('sheet');

  const title = el('div', 'sheet-title');
  const sub = el('div', 'sheet-sub');
  const close = el('button', 'sheet-close');
  close.innerHTML = ICONS.close;
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', closeSheet);
  const head = el('div', 'sheet-head');
  const heading = el('div');
  heading.append(title, sub);
  head.append(heading, close);

  const input = el('input', 'sheet-search');
  input.type = 'search';
  input.placeholder = 'Station, country or genre…';
  input.autocomplete = 'off';

  const list = el('ul', 'sheet-list');
  root.append(head, input, list);

  function stationRow(station, player, searchMode) {
    const current = player.station && player.station.id === station.id;
    const icon = !current ? ICONS.play
      : player.state === 'playing' ? ICONS.pause
      : player.state === 'loading' ? ICONS.loading
      : player.state === 'error' ? ICONS.alert : ICONS.play;

    const li = el('li', 'station');
    if (current) li.dataset.state = player.state;

    const main = el('button', 'station-main');
    main.type = 'button';
    main.addEventListener('click', () => (searchMode ? playAndReveal(station) : tapStation(station)));
    const text = el('span', 'station-text');
    const meta = [station.country, station.tags.join(', '), station.codec && `${station.codec} ${station.bitrate || ''}`.trim()]
      .filter(Boolean).join(' · ');
    text.append(el('span', 'station-name', station.name), el('span', 'station-meta', meta));
    const iconBox = el('span', 'station-icon');
    iconBox.innerHTML = icon;
    main.append(iconBox, text);

    const star = el('button', 'station-star');
    star.innerHTML = isFavorite(station.id) ? ICONS.starFilled : ICONS.star;
    star.type = 'button';
    star.setAttribute('aria-label', 'Toggle favorite');
    star.addEventListener('click', () => toggleFavorite(station));

    li.append(main, star);
    return li;
  }

  function render() {
    const { sheet, favorites, player } = store.get();
    root.hidden = !sheet;
    document.body.classList.toggle('sheet-open', !!sheet);
    if (!sheet) return;

    const searchMode = sheet.mode === 'search';
    input.hidden = !searchMode;

    let rows = [];
    let emptyText = '';
    if (sheet.mode === 'place') {
      const place = getPlace(sheet.placeId);
      rows = place ? place.stations : [];
      title.textContent = place ? place.label : 'Stations';
      sub.textContent = place ? `${rows.length} station${rows.length === 1 ? '' : 's'}` : '';
    } else if (sheet.mode === 'favorites') {
      rows = favorites;
      title.textContent = 'Favorites';
      sub.textContent = `${rows.length} saved`;
      emptyText = 'Tap the star on any station to save it here.';
    } else {
      rows = searchStations(input.value);
      title.textContent = 'Search';
      sub.textContent = rows.length ? `${rows.length} result${rows.length === 1 ? '' : 's'}` : '';
      emptyText = input.value.trim().length < 2 ? 'Type at least 2 letters.' : 'No stations found.';
    }

    list.replaceChildren(
      ...rows.slice(0, MAX_ROWS).map((s) => stationRow(s, player, searchMode)),
    );
    if (!rows.length && emptyText) list.append(el('li', 'sheet-empty', emptyText));
  }

  let last = {};
  store.subscribe(({ sheet, favorites, player }) => {
    const next = { sheet, favorites, id: player.station?.id, state: player.state };
    if (Object.keys(next).every((k) => next[k] === last[k])) return;
    const enteringSearch = sheet?.mode === 'search' && last.sheet?.mode !== 'search';
    last = next;
    render();
    if (enteringSearch) input.focus();
  });

  input.addEventListener('input', render);
}
