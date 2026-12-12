// ui/statusBar.js
//
// WHAT: Small message bar: loading / success / warning / error.
// WHY:  Phase 1 only logged errors to the console, which is painful on
//       a phone. Errors now show on screen; info/ok messages fade out.

import { store } from '../core/state.js';

export function mountStatusBar() {
  const el = document.getElementById('statusBar');
  let hideTimer = null;

  store.subscribe(({ status }) => {
    el.textContent = status.message;
    el.dataset.level = status.level;
    el.classList.add('visible');
    clearTimeout(hideTimer);
    if (status.level === 'info' || status.level === 'ok') {
      hideTimer = setTimeout(() => el.classList.remove('visible'), 3500);
    }
  });
}
