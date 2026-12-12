# Data Sources — Earth View

Documents every external data/imagery/library source Earth View depends
on. Update this file whenever a new phase adds a provider.

---

## CesiumJS (engine, via CDN)

- **Purpose:** The 3D globe rendering engine itself.
- **Loaded via:** `https://cdn.jsdelivr.net/npm/cesium@1.120.0/Build/Cesium/Cesium.js`
  (and matching `widgets.css`) — no npm install, no build step.
- **Authentication:** None.
- **License / terms:** Apache 2.0. See https://github.com/CesiumGS/cesium/blob/main/LICENSE.md
- **Usage restrictions:** None beyond the Apache 2.0 terms. jsDelivr's
  own fair-use CDN policy applies for the hosting itself.
- **Update frequency:** Pinned to a specific version (1.120.0) in
  `index.html` — bump deliberately, not automatically, so a Cesium
  update can't silently break the app.

## Esri World Imagery (basemap)

- **Purpose:** Satellite/aerial base imagery for the 3D globe.
- **Endpoint used:** `https://server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer`
- **Authentication:** None. No Cesium Ion token or API key required.
- **Attribution:** Required. Satisfied automatically by Cesium's default
  credit display (bottom-left of the viewer) — do not hide or remove it.
- **License / terms:** Free for use within Esri's ArcGIS Online terms
  of use for developers. Review before any high-traffic or commercial
  deployment: https://www.esri.com/en-us/legal/terms/full-master-agreement
- **Usage restrictions:** Intended for reasonable, non-bulk-download use.
- **Update frequency:** Static/rarely updated basemap imagery.

## Radio Browser API (radio station directory)

- **Purpose:** Radio station list with map coordinates, for the Radio
  Garden-style radio layer (Phase 3).
- **Endpoints used:** server discovery `https://all.api.radio-browser.info/json/servers`
  (fallback mirrors `de1`/`de2`/`fi1`/`nl1.api.radio-browser.info`);
  `GET /json/stations/search?has_geo_info=true&hidebroken=true&order=clickcount&reverse=true&limit=4000`;
  `GET /json/url/{stationuuid}` to report a listen (the API asks apps to do this).
- **Authentication:** None. The docs ask clients to send a descriptive
  User-Agent; browsers don't let pages set that header, so none is sent.
- **License / terms:** The API is free and open source (docs: https://api.radio-browser.info/).
  Station metadata is community-contributed.
- **Usage restrictions:** Mirrors can disappear, so never hard-code a
  single server; the service shuffles and fails over. Be gentle: one
  bulk request per page load, no polling.
- **Limitations:** Only stations with coordinates appear on the globe, so
  coverage is smaller than the full directory. HLS (.m3u8) streams are
  skipped because plain `<audio>` can't play them on most Android browsers.
- **Streams:** Audio comes directly from each station's own server, not
  from Radio Browser; availability and terms are the stations' own.
  `http://` streams are blocked if the app is ever served over `https://`.
- **Update frequency:** Live; station list changes continuously.

## Cesium Ion (reserved, not currently used)

- **Purpose:** Not used in Phase 1. Reserved for a future phase if
  Cesium World Terrain or other Ion-hosted assets are added.
- **Authentication:** Would require an Ion access token, set in a small
  `src/core/config.js` (not committed with a real token) rather than a
  `.env` file, since there's no build step to inject environment
  variables here.
- **Status:** Not wired in.

---

## Notes

- This build intentionally has zero npm dependencies — Cesium loads
  from a CDN `<script>` tag, everything else is plain JS/CSS/HTML. This
  was a deliberate change from the original Vite-based plan, made to
  fit the developer's actual device storage constraints (no
  `node_modules`, no install step).
- Each new data layer gets its own entry here, per the project's
  architecture rules, before being wired in.
- No API keys are required for anything currently in the app.
