// ui/zoomSlider.js — vertical slider that zooms the camera in and out.
//
// The scale is logarithmic, so each part of the track feels like the same
// amount of zoom whether you are over a continent or over a city.

import { MIN_HEIGHT, MAX_HEIGHT } from '../core/camera.js';
import { ICONS } from './icons.js';

const STEPS = 500;
const BUTTON_STEP = 30;
const RANGE = Math.log(MAX_HEIGHT / MIN_HEIGHT);

// Top of the slider (STEPS) is closest to the ground.
const heightFor = (value) => MAX_HEIGHT * Math.exp(-(value / STEPS) * RANGE);
const valueFor = (height) => {
  const v = (Math.log(MAX_HEIGHT / height) / RANGE) * STEPS;
  return Math.round(Math.max(0, Math.min(STEPS, v)));
};

export function mountZoomSlider(viewer) {
  const { camera, scene } = viewer;

  const root = document.createElement('div');
  root.className = 'zoom-control';

  const percent = document.createElement('div');
  percent.className = 'zoom-percent';
  percent.textContent = '0%';
  percent.setAttribute('aria-live', 'polite');

  const button = (label, icon, direction) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zoom-btn';
    b.title = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = icon;
    b.addEventListener('click', () => {
      zoomTo(Number(input.value) + direction * BUTTON_STEP);
    });
    return b;
  };

  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'zoom-range';
  input.min = '0';
  input.max = String(STEPS);
  input.step = '1';
  input.setAttribute('aria-label', 'Zoom');
  input.setAttribute('aria-orientation', 'vertical');

  function applyZoom(value) {
    camera.cancelFlight();
    const { longitude, latitude } = camera.positionCartographic;
    camera.setView({
      destination: Cesium.Cartesian3.fromRadians(longitude, latitude, heightFor(value)),
      orientation: { heading: camera.heading, pitch: camera.pitch, roll: camera.roll },
    });
    scene.requestRender();
  }

  function zoomTo(value) {
    input.value = String(Math.max(0, Math.min(STEPS, value)));
    applyZoom(Number(input.value));
  }

  input.addEventListener('input', () => applyZoom(Number(input.value)));

  // Keep the knob in step with pinch, scroll and fly-to movements.
  let dragging = false;
  input.addEventListener('pointerdown', () => { dragging = true; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointercancel', () => { dragging = false; });
  scene.postRender.addEventListener(() => {
    if (dragging) return;
    const next = String(valueFor(camera.positionCartographic.height));
    if (input.value !== next) input.value = next;
    percent.textContent = `${Math.round((Number(input.value) / STEPS) * 100)}%`;
  });

  input.addEventListener('input', () => {
    percent.textContent = `${Math.round((Number(input.value) / STEPS) * 100)}%`;
  });

  root.append(percent, button('Zoom in', ICONS.plus, 1), input, button('Zoom out', ICONS.minus, -1));
  document.body.appendChild(root);
}
