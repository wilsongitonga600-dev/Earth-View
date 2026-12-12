// core/layerManager.js
//
// WHAT: Registers data layers and runs their lifecycle:
//       register -> (lazy) init -> show/hide -> refresh -> destroy.
// WHY:  Every later phase (earthquakes, satellites, weather...) is a
//       layer. Putting lifecycle and error handling here means a layer
//       only describes *its* data, and one broken layer can't take the
//       app down.
//
// LAYER CONTRACT (an object with):
//   id: string                      unique
//   name: string                    shown in the layer panel
//   init(viewer): Promise|void      create entities/data sources, load data
//   show(): void                    make visible
//   hide(): void                    make invisible (keep data in memory)
//   refresh?(): Promise|void        optional; re-fetch data
//   refreshIntervalMs?: number      optional; auto-refresh while enabled
//   destroy?(): void                optional; free resources
//
// STATUS per layer: registered | loading | enabled | disabled | error

import { getViewer } from './viewer.js';
import { store, setStatus } from './state.js';

const entries = new Map(); // id -> { layer, status, initialized, desired, timer }

function publish(id, status, error = null) {
  const entry = entries.get(id);
  entry.status = status;
  store.set({
    layers: {
      ...store.get().layers,
      [id]: {
        id,
        name: entry.layer.name,
        status,
        error: error ? String(error.message || error) : null,
      },
    },
  });
}

function getEntry(id) {
  const entry = entries.get(id);
  if (!entry) throw new Error(`Unknown layer: ${id}`);
  return entry;
}

export function registerLayer(layer) {
  if (!layer?.id || !layer?.name || typeof layer.init !== 'function'
      || typeof layer.show !== 'function' || typeof layer.hide !== 'function') {
    throw new Error('registerLayer(): layer needs id, name, init(), show(), hide().');
  }
  if (entries.has(layer.id)) {
    throw new Error(`Layer already registered: ${layer.id}`);
  }
  entries.set(layer.id, { layer, status: 'registered', initialized: false, desired: false, timer: null });
  publish(layer.id, 'registered');
}

export async function enableLayer(id) {
  const entry = getEntry(id);
  if (entry.status === 'enabled' || entry.status === 'loading') return;

  const { layer } = entry;
  entry.desired = true;
  publish(id, 'loading');
  setStatus('info', `Loading ${layer.name}…`);

  try {
    if (!entry.initialized) {
      await layer.init(getViewer());
      entry.initialized = true;
    }
    // The user may have switched the layer off while init was running.
    if (!entry.desired) {
      layer.hide();
      publish(id, 'disabled');
      return;
    }
    layer.show();
    if (layer.refreshIntervalMs && !entry.timer) {
      entry.timer = setInterval(() => refreshLayer(id), layer.refreshIntervalMs);
    }
    publish(id, 'enabled');
    setStatus('ok', `${layer.name} on`);
  } catch (err) {
    console.error(`Layer "${id}" failed to enable:`, err);
    publish(id, 'error', err);
    setStatus('error', `${layer.name} failed: ${err.message || err}`);
  }
}

export function disableLayer(id) {
  const entry = getEntry(id);
  entry.desired = false;
  if (entry.timer) { clearInterval(entry.timer); entry.timer = null; }
  if (entry.status === 'loading') return; // enableLayer() will notice `desired`
  if (entry.initialized) entry.layer.hide();
  publish(id, 'disabled');
  setStatus('info', `${entry.layer.name} off`);
}

export async function refreshLayer(id) {
  const entry = getEntry(id);
  if (entry.status !== 'enabled' || typeof entry.layer.refresh !== 'function') return;
  try {
    await entry.layer.refresh();
  } catch (err) {
    // A failed refresh keeps the layer on with its old data.
    console.warn(`Layer "${id}" refresh failed:`, err);
    setStatus('warn', `${entry.layer.name} refresh failed — showing old data`);
  }
}

export async function toggleLayer(id) {
  const { status } = getEntry(id);
  if (status === 'enabled' || status === 'loading') return disableLayer(id);
  return enableLayer(id); // registered, disabled, or error (= retry)
}

export function destroyLayer(id) {
  const entry = getEntry(id);
  disableLayer(id);
  if (entry.initialized && entry.layer.destroy) entry.layer.destroy();
  entries.delete(id);
  const { [id]: _removed, ...rest } = store.get().layers;
  store.set({ layers: rest });
}
