// ui/navigationJoystick.js
//
// A compact touch joystick for horizontal globe rotation.
// It drives Cesium's existing camera API and leaves native drag/pinch controls intact.

export function mountNavigationJoystick(viewer) {
  const base = document.createElement('button');
  base.type = 'button';
  base.className = 'navigation-joystick';
  // Inline placement is intentional: keep the control above Cesium's canvas
  // even if a mobile browser applies unexpected viewport or stacking rules.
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
  base.setAttribute('aria-label', 'Globe rotation joystick. Drag left or right to rotate the Earth.');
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
  let axis = 0;
  let frameId = 0;
  let previousTime = 0;

  function setAxis(value) {
    const normalized = Math.max(-1, Math.min(1, value));
    axis = Math.abs(normalized) < deadZone ? 0 : normalized;
    const offset = axis * radius;
    knob.style.transform = `translate(calc(-50% + ${offset}px), -50%)`;
    if (axis && !frameId) {
      previousTime = 0;
      frameId = requestAnimationFrame(rotateFrame);
    }
  }

  function rotateFrame(time) {
    frameId = 0;
    if (!axis) return;

    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    const amount = axis * maxRadiansPerSecond * delta;

    if (amount > 0) viewer.camera.rotateRight(amount);
    else if (amount < 0) viewer.camera.rotateLeft(-amount);

    frameId = requestAnimationFrame(rotateFrame);
  }

  function updateFromPointer(event) {
    const rect = base.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    setAxis(Math.max(-1, Math.min(1, dx / radius)));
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
    setAxis(0);
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    previousTime = 0;
  }

  base.addEventListener('pointerup', releasePointer);
  base.addEventListener('pointercancel', releasePointer);
  base.addEventListener('lostpointercapture', releasePointer);

  base.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    setAxis(event.key === 'ArrowLeft' ? -1 : 1);
  });

  base.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      setAxis(0);
    }
  });

  base.addEventListener('blur', () => {
    releasePointer();
  });

  return () => {
    if (frameId) cancelAnimationFrame(frameId);
    base.remove();
  };
}
