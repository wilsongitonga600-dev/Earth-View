# Earth View

An original interactive 3D Earth visualization app — part of the
**Nook** collection of experimental interfaces. Technically inspired by
the open-source [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view)
project (and its keyless-first [Ghost Edition](https://github.com/Gh0st-mods/Gods-Eye-Ghost-Edition)
rebuild), but built independently with its own architecture and identity.

**Status: Phase 3 — Radio.** A Radio Garden-style experience: green dots
on the globe are places with live radio stations. Tap a dot to see its
stations, tap a station to listen. Stations come from the free, keyless
[Radio Browser](https://api.radio-browser.info/) directory.

Features: tap-to-listen, now-playing bar (play/pause/stop), random
station 🎲, favourites ★ (saved on the device), search 🔍 by name,
country or genre, lock-screen controls via the Media Session API.

---

## Tech stack

- HTML / CSS / vanilla JavaScript (ES modules)
- [CesiumJS](https://cesium.com/platform/cesiumjs/) — loaded from a CDN,
  no build step
- [Esri World Imagery](https://www.arcgis.com/) — keyless basemap

**No npm install, no Vite, no `node_modules`.** This project runs
directly from static files — chosen deliberately to fit development on
a storage-constrained Android/Termux setup, where a Cesium+Vite
`node_modules` folder (400–600MB) doesn't reliably fit.

---

## Setup

No installation step. Because the app uses ES module `import`/`export`,
it must be served over HTTP — opening `index.html` directly as a
`file://` URL will fail (browsers block module imports over `file://`).

From the project folder:

```
node server.js 8080
```

(`python -m http.server 8080` also works.) Add `?debug` to the URL to
load the Eruda on-device console.

Then open `http://localhost:8080` in a browser on the same device.

Any static file server works (`npx serve`, `php -S`, etc.) — Python's
is just usually already available.

---

## Architecture

```
External Data → Data Service → Data Normalizer → Layer Manager
              → Visualization Layer → Cesium → UI
```

```
index.html
src/
├── main.js              # bootstrap only
├── core/                # viewer, scene, camera, state store, layerManager
├── data/
│   ├── radioBrowserService.js  # network: mirror discovery, failover, fetch
│   ├── stationNormalizer.js    # raw API record -> app station; grouping into places
│   └── radioData.js            # in-memory stations/places + search
├── services/
│   ├── audioPlayer.js          # the shared <audio> element + media session
│   ├── favorites.js            # localStorage favourites
│   └── radioController.js      # actions: select place, play, random, ...
├── layers/radioLayer.js        # globe dots + tap picking
└── ui/                         # toolbar, nowPlaying, stationSheet, statusBar, layerPanel
styles/                         # base, globe, hud, ui
```

Note: since Cesium loads as a global via `<script>` (not `import
Cesium from 'cesium'`), every file that needs it just references the
`Cesium` global directly. This is the trade-off for skipping a bundler.

Later phases add `data/`, `layers/`, `services/`, and `ui/` as each
feature needs them — see `CLAUDE.md` for the full phase plan.

---

## Development phases

1. **Foundation** — Cesium, globe, camera, basic UI *(done)*
2. **Architecture** — LayerManager, app state, lifecycle, error handling *(done)*
3. **Radio** — Radio Browser stations, player, favourites, search *(current)*
3b. Earthquakes (USGS)
4. Satellites
5. Weather (Open-Meteo)
6. Location search
7. Aircraft
8. Vessels
9. Fires
10. Polish and performance

---

## Known limitations (Phase 3)

- Only stations that have map coordinates appear, so coverage is smaller than Radio Garden's
- HLS (.m3u8) streams are skipped (no hls.js yet)
- Loads the 4,000 most-clicked geo-tagged stations (a few MB) on every start; no caching yet
- Some stations are offline or geo-tagged wrongly — that's community data
- If served over `https://`, `http://` streams are blocked by the browser (fine on `http://localhost`)
- No mobile touch-gesture verification yet
- No hot-reload during development — edit a file, then manually
  refresh the browser (the trade-off for having no build tool)

---

## License

Application code: MIT (see `LICENSE`).
Cesium and imagery: see `DATA_SOURCES.md` for each provider's own terms.
