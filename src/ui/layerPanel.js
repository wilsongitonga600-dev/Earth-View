// ui/layerPanel.js
//
// WHAT: A toggle list of registered layers (top-right).
// WHY:  The first user-facing control. It only reads the store and calls
//       the LayerManager — it never touches Cesium.

import { store } from '../core/state.js';
import { toggleLayer } from '../core/layerManager.js';

export function mountLayerPanel() {
  const root = document.getElementById('layerPanel');

  store.subscribe(({ layers }) => {
    root.replaceChildren();
    for (const layer of Object.values(layers)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'layer-toggle';
      btn.dataset.status = layer.status;
      btn.title = layer.error || '';
      const label = { loading: '…', enabled: 'ON', error: 'retry' }[layer.status] || 'OFF';
      btn.textContent = `${layer.name} · ${label}`;
      btn.addEventListener('click', () => toggleLayer(layer.id));
      root.appendChild(btn);
    }
  });
}
