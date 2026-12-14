// core/viewer.js
//
// WHAT: Creates and owns the single Cesium.Viewer instance for the app.
// WHY:  Cesium is expensive to initialize twice, and having two Viewers
//       fighting over the same canvas causes subtle, hard-to-debug bugs.
//       Every other module asks *this* file for the viewer instead of
//       constructing its own.
// HOW:  createViewer() is guarded so calling it twice returns the
//       existing instance rather than creating a new one. getViewer()
//       is how later modules (layers, UI) reach the same instance.
//
// NOTE: This project loads Cesium from a CDN <script> tag (see
// index.html), so `Cesium` is a global — there's no `import * as
// Cesium from 'cesium'` here, unlike a bundled/npm setup. Every file
// that needs Cesium just references the global directly.

let viewerInstance = null;

export function createViewer(containerId, imageryProvider) {
  if (viewerInstance) {
    console.warn('createViewer() called again — returning the existing instance.');
    return viewerInstance;
  }

  viewerInstance = new Cesium.Viewer(containerId, {
    // `imageryProvider` was removed from Viewer options in Cesium 1.107+;
    // the supported way is to hand it a ready-made base ImageryLayer.
    baseLayer: new Cesium.ImageryLayer(imageryProvider),
    // Phase 1 keeps the UI intentionally bare — Cesium's default widgets
    // don't fit Earth View's own UI yet. Switched off here, not deleted
    // from the API, so a later phase can re-enable specific ones.
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    animation: false,
    timeline: false,
    fullscreenButton: false,
    infoBox: false,
    selectionIndicator: false,
    // Draw a new frame only when something changes, instead of 60 times a
    // second while the globe sits still. Saves GPU, battery and heat.
    requestRenderMode: true,
    maximumRenderTimeChange: Infinity,
    // Note: the credit/attribution display at the bottom-left is left
    // at its default and must stay visible — it satisfies Esri's
    // imagery attribution requirement. See DATA_SOURCES.md.
  });

  return viewerInstance;
}

export function getViewer() {
  if (!viewerInstance) {
    throw new Error('getViewer() called before createViewer() — check bootstrap order in main.js.');
  }
  return viewerInstance;
}
