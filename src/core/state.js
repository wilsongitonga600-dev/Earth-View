// core/state.js
//
// WHAT: A tiny observable store plus a status-message helper.
// WHY:  Layers, the layer panel and the status bar all need to react to
//       the same facts (which layers are on, what went wrong) without
//       importing each other. They share this store instead.

export function createStore(initial = {}) {
  let state = { ...initial };
  const subscribers = new Set();

  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...patch };
      subscribers.forEach((fn) => {
        try { fn(state); } catch (err) { console.error('store subscriber failed:', err); }
      });
    },
    subscribe(fn) {
      subscribers.add(fn);
      fn(state); // fire once immediately so UI renders its first state
      return () => subscribers.delete(fn);
    },
  };
}

// level: 'info' | 'ok' | 'warn' | 'error'
export const store = createStore({
  layers: {},
  sheet: null,                              // { mode: 'place'|'favorites'|'search', placeId? } | null
  player: { station: null, state: 'idle' }, // state: idle|loading|playing|paused|error
  favorites: [],
  status: { level: 'info', message: 'Starting…', at: Date.now() },
});

export function setStatus(level, message) {
  store.set({ status: { level, message, at: Date.now() } });
}
