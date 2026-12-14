// core/scene.js
//
// WHAT: Baseline scene settings — atmosphere, fog, lighting.
// WHY:  Kept separate from viewer.js so scene *tuning* doesn't get
//       tangled up with viewer *construction*. If Phase 10 (polish)
//       wants day/night shading or bloom, it changes this file only.

export function configureScene(viewer) {
  const { scene } = viewer;

  scene.globe.enableLighting = false; // day/night shading is a later polish item, not Phase 1
  scene.skyAtmosphere.show = true;
  scene.fog.enabled = true;

  // Performance: these cost GPU time on every frame and add little here,
  // because day/night lighting is off.
  scene.globe.showGroundAtmosphere = false;
  scene.globe.dynamicAtmosphereLighting = false;
  scene.postProcessStages.fxaa.enabled = false;

  // Keep more map tiles in memory so turning back doesn't reload them.
  scene.globe.tileCacheSize = 300;
  // Phones can take slightly coarser tiles, which means far fewer to draw.
  if (window.matchMedia('(pointer: coarse)').matches) {
    scene.globe.maximumScreenSpaceError = 2.5;
  }
}
