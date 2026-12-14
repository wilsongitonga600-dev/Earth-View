// main.js
//
// Bootstrap only. Wires the pieces together in order and does nothing
// else. Logic belongs in core/, data/, services/, layers/ or ui/.

import { createViewer } from './core/viewer.js';
import { configureScene } from './core/scene.js';
import { setupCamera } from './core/camera.js';
import { registerLayer, enableLayer } from './core/layerManager.js';
import { setStatus } from './core/state.js';
import { initRadio } from './services/radioController.js';
import { createRadioLayer } from './layers/radioLayer.js';
import { mountStatusBar } from './ui/statusBar.js';
import { mountLayerPanel } from './ui/layerPanel.js';
import { mountToolbar } from './ui/toolbar.js';
import { mountNowPlaying } from './ui/nowPlaying.js';
import { mountStationSheet } from './ui/stationSheet.js';
import { mountNavigationJoystick } from './ui/navigationJoystick.js';
import { mountZoomSlider } from './ui/zoomSlider.js';

async function bootstrap() {
  mountStatusBar();
  mountLayerPanel();
  mountToolbar();
  mountNowPlaying();
  mountStationSheet();
  initRadio();

  // Esri World Imagery: free, keyless, no Cesium Ion token required.
  const imageryProvider = await Cesium.ArcGisMapServerImageryProvider.fromUrl(
    'https://server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer'
  );

  const viewer = createViewer('cesiumContainer', imageryProvider);
  configureScene(viewer);
  setupCamera(viewer);
  mountNavigationJoystick(viewer);
  mountZoomSlider(viewer);

  registerLayer(createRadioLayer());
  enableLayer('radio'); // on by default; the layer panel can switch it off
}

bootstrap().catch((err) => {
  console.error('Earth View failed to start:', err);
  setStatus('error', `Failed to start: ${err.message || err}`);
});
