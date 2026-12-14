// ui/icons.js — inline SVG icons shared by the toolbar, player and station list.
// Static markup only: never build these from station data.

const svg = (body) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;

const STAR = '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>';

export const ICONS = {
  shuffle: svg('<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>'),
  star: svg(STAR),
  starFilled: svg(STAR.replace('<path ', '<path style="fill:currentColor" ')),
  search: svg('<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>'),
  play: svg('<path style="fill:currentColor" d="M7 4.5v15l12-7.5Z"/>'),
  pause: svg('<path d="M8 5v14"/><path d="M16 5v14"/>'),
  stop: svg('<rect style="fill:currentColor" x="6" y="6" width="12" height="12" rx="1.5"/>'),
  close: svg('<path d="M6 6l12 12"/><path d="M18 6 6 18"/>'),
  loading: svg('<path d="M12 3a9 9 0 1 1-9 9"/>'),
  alert: svg('<path d="M12 5v9"/><path d="M12 19h.01"/>'),
  plus: svg('<path d="M12 5v14"/><path d="M5 12h14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
};
