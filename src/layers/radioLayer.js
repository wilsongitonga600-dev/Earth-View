// layers/radioLayer.js
//
// WHAT: Draws one green dot per place that has radio stations; tapping a
//       dot opens that place's stations (Radio Garden style).
// DATA: Radio Browser API — see DATA_SOURCES.md.

import { fetchGeoStations } from '../data/radioBrowserService.js';
import { loadStations, getPlaces } from '../data/radioData.js';
import { selectPlace } from '../services/radioController.js';
import { setStatus } from '../core/state.js';

const STATION_LIMIT = 4000; // most-clicked stations that have coordinates
const TAP_TOLERANCE_PX = 24; // fat-finger friendly on phones

const sizeFor = (count) => Math.min(14, 6 + Math.log2(count) * 1.6);

export function createRadioLayer() {
  let viewer = null;
  let points = null;
  let handler = null;

  return {
    id: 'radio',
    name: 'Radio stations',

    async init(v) {
      viewer = v;
      setStatus('info', 'Loading radio stations…');
      const raw = await fetchGeoStations({ limit: STATION_LIMIT });
      const { stations, places } = loadStations(raw);
      if (!places) throw new Error('no playable stations returned');

      points = viewer.scene.primitives.add(new Cesium.PointPrimitiveCollection());
      const color = Cesium.Color.fromCssColorString('#3ecf8e').withAlpha(0.9);
      const outline = Cesium.Color.WHITE.withAlpha(0.6);
      const scale = new Cesium.NearFarScalar(1.5e6, 1.4, 2.0e7, 0.7);

      for (const place of getPlaces()) {
        points.add({
          id: place.id, // returned by scene.pick() when tapped
          position: Cesium.Cartesian3.fromDegrees(place.lon, place.lat),
          pixelSize: sizeFor(place.stations.length),
          color,
          outlineColor: outline,
          outlineWidth: 1,
          scaleByDistance: scale,
        });
      }

      handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction(({ position }) => {
        if (!points.show) return;
        const picked = viewer.scene.pick(position, TAP_TOLERANCE_PX, TAP_TOLERANCE_PX);
        if (Cesium.defined(picked) && typeof picked.id === 'string') selectPlace(picked.id);
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      viewer.scene.requestRender();
      setStatus('ok', `${stations} stations in ${places} places — tap a dot`);
    },

    show() { points.show = true; viewer.scene.requestRender(); },
    hide() { points.show = false; viewer.scene.requestRender(); },

    destroy() {
      handler?.destroy();
      if (points) viewer.scene.primitives.remove(points);
    },
  };
}
