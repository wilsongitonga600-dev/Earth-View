// core/camera.js
//
// WHAT: Sets the initial camera position/behavior.
// WHY:  Cesium's default starting view is a wide shot of North America.
//       Centering on the globe generally (0° lon, 20° lat, far out) is
//       a more neutral "here's the whole Earth" opening shot.

import { getViewer } from './viewer.js';

// Zoom limits in metres, shared with the zoom slider.
export const MIN_HEIGHT = 1000;
export const MAX_HEIGHT = 40000000;

export function setupCamera(viewer) {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(0, 20, 20000000),
    duration: 2,
  });

  // Keep the camera from clipping through the globe or flying off into
  // space on an aggressive scroll/pinch — a real risk on touch devices
  // where gestures are less precise than a mouse.
  viewer.scene.screenSpaceCameraController.minimumZoomDistance = MIN_HEIGHT;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance = MAX_HEIGHT;
}

// Fly to a spot, leaving it in the upper part of the screen so a bottom
// sheet doesn't cover it. (Camera sits a few degrees south of the target.)
export function flyToPlace(lon, lat, height = 2500000) {
  getViewer().camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(lon, Math.max(-85, lat - 3), height),
    duration: 1.5,
  });
}
