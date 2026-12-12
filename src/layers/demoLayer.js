// layers/demoLayer.js
//
// A throwaway layer that exists only to prove the LayerManager works
// (init, show/hide, refresh timer, error handling). Delete this file
// and its registration in main.js when Phase 3 (earthquakes) lands.

export function createDemoLayer() {
  let dataSource = null;
  let entity = null;

  return {
    id: 'demo',
    name: 'Demo marker',
    refreshIntervalMs: 5000,

    async init(viewer) {
      dataSource = new Cesium.CustomDataSource('demo');
      entity = dataSource.entities.add({
        position: Cesium.Cartesian3.fromDegrees(36.8219, -1.2921), // Nairobi
        point: { pixelSize: 12, color: Cesium.Color.ORANGE, outlineColor: Cesium.Color.WHITE, outlineWidth: 2 },
        label: {
          text: 'Demo',
          font: '14px sans-serif',
          pixelOffset: new Cesium.Cartesian2(0, -22),
          fillColor: Cesium.Color.WHITE,
        },
      });
      await viewer.dataSources.add(dataSource);
    },

    show() { dataSource.show = true; },
    hide() { dataSource.show = false; },

    refresh() {
      entity.label.text = `Demo ${new Date().toLocaleTimeString()}`;
    },

    destroy() {
      dataSource?.entities.removeAll();
    },
  };
}
