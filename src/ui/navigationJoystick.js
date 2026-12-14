// ui/navigationJoystick.js
//
// A compact touch joystick for globe rotation.
// It drives Cesium's existing camera API and leaves native drag/pinch controls intact.

export function mountNavigationJoystick(viewer) {
  const base = document.createElement('button');
  base.type = 'button';
  base.className = 'navigation-joystick';
  base.style.cssText = [
    'position:fixed',
    'display:grid',
    'visibility:visible',
    'opacity:1',
    'left:max(16px, env(safe-area-inset-left))',
    'bottom:max(104px, calc(env(safe-area-inset-bottom) + 92px))',
    'z-index:2147483000',
    'width:132px',
    'height:132px',
    'pointer-events:auto'
  ].join(';');
  base.setAttribute(
    'aria-label',
    'Globe rotation joystick. Drag in any direction to rotate the Earth.'
  );
  base.setAttribute('aria-describedby', 'joystick-help');
  base.innerHTML = `
    <span class="joystick-track" aria-hidden="true"></span>
    <span class="joystick-knob" aria-hidden="true"></span>
    <span class="joystick-help" id="joystick-help">DRAG TO ROTATE</span>
  `;

  document.body.appendChild(base);

  const knob = base.querySelector('.joystick-knob');
  const radius = 42;
  const deadZone = 0.12;
  const maxRadiansPerSecond = 0.72;
  let pointerId = null;
  let axisX = 0;
  let axisY = 0;
  let frameId = 0;
  let previousTime = 0;
  const pressedKeys = new Set();

  function setAxes(x, y) {
    // Clamp diagonals to a unit circle so diagonal movement is not faster.
    const magnitude = Math.hypot(x, y);
    if (magnitude > 1) {
      x /= magnitude;
      y /= magnitude;
    }

    axisX = Math.abs(x) < deadZone ? 0 : x;
    axisY = Math.abs(y) < deadZone ? 0 : y;

    knob.style.transform =
      `translate(calc(-50% + ${axisX * radius}px), calc(-50% + ${axisY * radius}px))`;

    if ((axisX || axisY) && !frameId) {
      previousTime = 0;
      frameId = requestAnimationFrame(rotateFrame);
    }
  }

  function rotateFrame(time) {
    frameId = 0;
    if (!axisX && !axisY) return;

    const delta = previousTime
      ? Math.min((time - previousTime) / 1000, 0.05)
      : 0;
    previousTime = time;
    const amount = maxRadiansPerSecond * delta;

    // Cesium rotates the camera around the globe, so its camera directions
    // are opposite to the direction the globe appears to move on screen.
    // Invert both axes to make joystick direction match globe movement.
    if (axisX < 0) viewer.camera.rotateRight(-axisX * amount);
    else if (axisX > 0) viewer.camera.rotateLeft(axisX * amount);

    if (axisY < 0) viewer.camera.rotateDown(-axisY * amount);
    else if (axisY > 0) viewer.camera.rotateUp(axisY * amount);

    frameId = requestAnimationFrame(rotateFrame);
  }

  function updateFromPointer(event) {
    const rect = base.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    setAxes(
      Math.max(-1, Math.min(1, dx / radius)),
      Math.max(-1, Math.min(1, dy / radius))
    );
  }

  base.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    pointerId = event.pointerId;
    base.setPointerCapture(pointerId);
    updateFromPointer(event);
  });

  base.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    event.preventDefault();
    updateFromPointer(event);
  });

  function releasePointer(event) {
    if (event && event.pointerId !== pointerId) return;
    pointerId = null;
    pressedKeys.clear();
    setAxes(0, 0);
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    previousTime = 0;
  }

  base.addEventListener('pointerup', releasePointer);
  base.addEventListener('pointercancel', releasePointer);
  base.addEventListener('lostpointercapture', releasePointer);

  function updateFromKeys() {
    const x =
      (pressedKeys.has('ArrowRight') ? 1 : 0) -
      (pressedKeys.has('ArrowLeft') ? 1 : 0);
    const y =
      (pressedKeys.has('ArrowDown') ? 1 : 0) -
      (pressedKeys.has('ArrowUp') ? 1 : 0);
    setAxes(x, y);
  }

  base.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    pressedKeys.add(event.key);
    updateFromKeys();
  });

  base.addEventListener('keyup', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    pressedKeys.delete(event.key);
    updateFromKeys();
  });

  base.addEventListener('blur', () => {
    pressedKeys.clear();
    releasePointer();
  });

  return () => {
    if (frameId) cancelAnimationFrame(frameId);
    base.remove();
  };
}
