/**
 * Lightweight Web Audio synthesizer for nautical UI chimes and wooden bead clicks.
 */
window.CompassAbacus = window.CompassAbacus || {};

window.CompassAbacus.Audio = (function () {
  let audioCtx = null;
  let enabled = true;

  function setEnabled(value) {
    enabled = Boolean(value);
  }

  function isEnabled() {
    return enabled;
  }

  function getContext() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playChime(freq = 587.33, duration = 0.14) {
    if (!enabled) return;
    const ctx = getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playBeadClick(isTen = false) {
    if (!enabled) return;
    const ctx = getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(isTen ? 340 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(isTen ? 180 : 240, now + 0.065);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  function playSuccess() {
    if (!enabled) return;
    playChime(523.25, 0.12);
    window.setTimeout(() => playChime(659.25, 0.12), 95);
    window.setTimeout(() => playChime(783.99, 0.2), 190);
  }

  function playHint() {
    if (!enabled) return;
    playChime(329.63, 0.13);
    window.setTimeout(() => playChime(293.66, 0.16), 110);
  }

  return {
    setEnabled,
    isEnabled,
    playChime,
    playBeadClick,
    playSuccess,
    playHint,
  };
})();
