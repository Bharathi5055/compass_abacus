/**
 * Interactive compass rose controller with gentle sea sway and pointer tracking.
 */
window.CompassAbacus = window.CompassAbacus || {};

window.CompassAbacus.Compass = (function () {
  let needleGroup = null;
  let compassStage = null;
  let pointerTargetAngle = null;
  let rafId = null;
  let reducedMotion = false;
  let startTime = 0;

  function setReducedMotion(value) {
    reducedMotion = Boolean(value);
    if (reducedMotion && needleGroup) {
      needleGroup.setAttribute('transform', 'translate(130, 136) rotate(0)');
    }
  }

  function handlePointerMove(event) {
    if (reducedMotion || !compassStage) return;
    const rect = compassStage.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = event.clientX - centerX;
    const dy = event.clientY - centerY;

    // Limit deflection to a pleasant nautical bearing nudge (-28deg to +28deg)
    const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const normalized = ((rawAngle + 180) % 360) - 180;
    pointerTargetAngle = Math.max(-28, Math.min(28, normalized * 0.28));
  }

  function handlePointerLeave() {
    pointerTargetAngle = null;
  }

  function tick(timestamp) {
    if (!startTime) startTime = timestamp;

    if (needleGroup && !reducedMotion) {
      const elapsedSec = (timestamp - startTime) / 1000;
      const seaSway = Math.sin(elapsedSec * 1.15) * 6.5;
      const angle = pointerTargetAngle !== null ? pointerTargetAngle : seaSway;
      needleGroup.setAttribute(
        'transform',
        `translate(130, 136) rotate(${angle.toFixed(2)})`
      );
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function init() {
    needleGroup = document.getElementById('compassNeedleGroup');
    compassStage = document.getElementById('compassStage');

    if (!needleGroup || !compassStage) return;

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  return {
    init,
    setReducedMotion,
  };
})();
