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
  scene.globe.showGroundAtmosphere = true;
  scene.globe.dynamicAtmosphereLighting = true;
}
