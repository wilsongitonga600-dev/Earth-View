// core/camera.js
//
// WHAT: Sets the initial camera position/behavior.
// WHY:  Cesium's default starting view is a wide shot of North America.
//       Centering on the globe generally (0° lon, 20° lat, far out) is
//       a more neutral "here's the whole Earth" opening shot.

import { getViewer } from './viewer.js';

export function setupCamera(viewer) {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(0, 20, 20000000),
    duration: 2,
  });

  // Keep the camera from clipping through the globe or flying off into
  // space on an aggressive scroll/pinch — a real risk on touch devices
  // where gestures are less precise than a mouse.
  viewer.scene.screenSpaceCameraController.minimumZoomDistance = 1000;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance = 40000000;
}

// Fly to a spot, leaving it in the upper part of the screen so a bottom
// sheet doesn't cover it. (Camera sits a few degrees south of the target.)
export function flyToPlace(lon, lat, height = 2500000) {
  getViewer().camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(lon, Math.max(-85, lat - 3), height),
    duration: 1.5,
  });
}
