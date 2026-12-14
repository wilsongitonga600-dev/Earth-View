// ui/navigationJoystick.js
//
// A touch joystick that rotates the globe in every direction.
// It drives Cesium's camera API and leaves native drag/pinch controls intact.

const DEAD_ZONE = 0.12;
const MAX_LATITUDE = 85 * (Math.PI / 180);
const MAX_SPEED = 0.9;      // radians per second when zoomed far out
const MIN_SPEED = 0.00008;  // keeps it usable at street level
const EARTH_RADIUS = 6378137;

export function mountNavigationJoystick(viewer) {
  const { camera, scene } = viewer;

  const base = document.createElement('button');
  base.type = 'button';
  base.className = 'navigation-joystick';
  base.setAttribute('aria-label', 'Globe rotation joystick. Drag, or use the arrow keys, to rotate the Earth.');
  base.innerHTML = `
    <span class="joystick-track" aria-hidden="true"></span>
    <span class="joystick-knob" aria-hidden="true"></span>
  `;
  document.body.appendChild(base);

  const knob = base.querySelector('.joystick-knob');
  let pointerId = null;
  let x = 0;
  let y = 0;
  let travel = 0;
  let rect = null;
  let frameId = 0;
  let previousTime = 0;

  function setAxis(nextX, nextY) {
    // Keep the knob inside the circle.
    const length = Math.hypot(nextX, nextY);
    if (length > 1) { nextX /= length; nextY /= length; }
    if (length < DEAD_ZONE) { nextX = 0; nextY = 0; }
    x = nextX;
    y = nextY;

    travel ||= base.offsetWidth * 0.3;
    knob.style.transform = `translate3d(${x * travel}px, ${y * travel}px, 0)`;

    if ((x || y) && !frameId) {
      previousTime = 0;
      frameId = requestAnimationFrame(rotateFrame);
    }
  }

  function rotateFrame(time) {
    frameId = 0;
    if (!x && !y) return;

    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 1 / 60;
    previousTime = time;

    // Slow down as you get closer, so the ground never races past.
    const { height, latitude } = camera.positionCartographic;
    const speed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, (height / EARTH_RADIUS) * 0.6));
    const step = speed * delta;

    // Camera orbit directions are opposite to the globe's visible movement.
    // Left should move the Earth left; right should move it right.
    if (x < 0) camera.rotateRight(-x * step);
    else if (x > 0) camera.rotateLeft(x * step);

    // Screen y grows downwards. Invert camera rotation so the Earth follows
    // the joystick: up moves the Earth up, down moves it down.
    if (y < 0 && latitude < MAX_LATITUDE) {
      camera.rotateDown(Math.min(-y * step, MAX_LATITUDE - latitude));
    } else if (y > 0 && latitude > -MAX_LATITUDE) {
      camera.rotateUp(Math.min(y * step, latitude + MAX_LATITUDE));
    }

    scene.requestRender();
    frameId = requestAnimationFrame(rotateFrame);
  }

  function updateFromPointer(event) {
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    setAxis(dx / travel, dy / travel);
  }

  function release(event) {
    if (event && event.pointerId !== undefined && event.pointerId !== pointerId) return;
    pointerId = null;
    keys.clear();
    setAxis(0, 0);
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  }

  base.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    camera.cancelFlight();
    pointerId = event.pointerId;
    base.setPointerCapture(pointerId);
    // Measure once per drag instead of on every move.
    rect = base.getBoundingClientRect();
    travel = rect.width * 0.3;
    updateFromPointer(event);
  });

  base.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    event.preventDefault();
    updateFromPointer(event);
  });

  base.addEventListener('pointerup', release);
  base.addEventListener('pointercancel', release);
  base.addEventListener('lostpointercapture', release);

  const ARROWS = {
    ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  };
  const keys = new Set();
  const applyKeys = () => {
    let kx = 0;
    let ky = 0;
    for (const key of keys) { kx += ARROWS[key][0]; ky += ARROWS[key][1]; }
    setAxis(kx, ky);
  };

  base.addEventListener('keydown', (event) => {
    if (!ARROWS[event.key]) return;
    event.preventDefault();
    if (!keys.size) camera.cancelFlight();
    keys.add(event.key);
    applyKeys();
  });
  base.addEventListener('keyup', (event) => {
    if (keys.delete(event.key)) applyKeys();
  });
  base.addEventListener('blur', () => release());
  window.addEventListener('resize', () => { travel = 0; });
}
