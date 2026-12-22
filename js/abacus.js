/**
 * Interactive 3-rod wooden abacus with click/drag beads and live azimuth compass needle.
 */
window.CompassAbacus = window.CompassAbacus || {};

window.CompassAbacus.Abacus = (function () {
  const BEAD_COUNT = 9;
  const TOP_PAD = 8;
  const BEAD_STEP = 26;
  const GAP_TRAVEL = 54;
  const DRAG_THRESHOLD_PX = 5;
  const SNAP_RATIO = 0.4;

  const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

  const ROD_CONFIG = [
    {
      key: 'hundreds',
      label: 'Hundreds',
      place: 100,
      trackId: 'rodTrackHundreds',
      badgeId: 'digitHundreds',
      readoutId: 'valHundreds',
    },
    {
      key: 'tens',
      label: 'Tens',
      place: 10,
      trackId: 'rodTrackTens',
      badgeId: 'digitTens',
      readoutId: 'valTens',
    },
    {
      key: 'ones',
      label: 'Ones',
      place: 1,
      trackId: 'rodTrackOnes',
      badgeId: 'digitOnes',
      readoutId: 'valOnes',
    },
  ];

  const counts = {
    hundreds: 0,
    tens: 0,
    ones: 0,
  };

  const els = {
    rods: {},
    beads: {},
  };

  let pulseTimer = null;
  let columnCount = 3;
  const changeListeners = new Set();

  function notifyChange() {
    const total = counts.hundreds * 100 + counts.tens * 10 + counts.ones;
    changeListeners.forEach((listener) => {
      try {
        listener(total, { ...counts });
      } catch {
        // Ignore listener errors to keep abacus responsive
      }
    });
  }

  function onChange(listener) {
    if (typeof listener === 'function') {
      changeListeners.add(listener);
    }
    return () => changeListeners.delete(listener);
  }

  function getBeadBaseY(index, isActive) {
    const activeY = TOP_PAD + (index - 1) * BEAD_STEP;
    return isActive ? activeY : activeY + GAP_TRAVEL;
  }

  function formatBearing(totalValue) {
    const deg = ((totalValue % 360) + 360) % 360;
    const cardinal = CARDINALS[Math.round(deg / 45) % 8];
    return {
      deg,
      text: `${String(deg).padStart(3, '0')}° ${cardinal}`,
    };
  }

  function buildAzimuthArcPath(deg) {
    if (deg <= 0) return '';
    const cx = 130;
    const cy = 130;
    const radius = 92;
    const rad = ((deg - 90) * Math.PI) / 180;
    const endX = cx + radius * Math.cos(rad);
    const endY = cy + radius * Math.sin(rad);
    const largeArc = deg > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${cx} ${cy - radius} A ${radius} ${radius} 0 ${largeArc} 1 ${endX.toFixed(2)} ${endY.toFixed(2)} Z`;
  }

  function renderDialTicks() {
    if (!els.azimuthTicks) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    els.azimuthTicks.innerHTML = '';

    for (let deg = 0; deg < 360; deg += 5) {
      const isMajor = deg % 30 === 0;
      const isMedium = deg % 15 === 0;
      const innerR = isMajor ? 92 : isMedium ? 96 : 99;
      const outerR = 104;

      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', '0');
      line.setAttribute('y1', String(-outerR));
      line.setAttribute('x2', '0');
      line.setAttribute('y2', String(-innerR));
      line.setAttribute('transform', `rotate(${deg})`);
      line.setAttribute(
        'stroke',
        isMajor ? 'rgba(247, 218, 139, 0.78)' : 'rgba(166, 216, 245, 0.3)'
      );
      line.setAttribute('stroke-width', isMajor ? '2' : '1');
      line.setAttribute('stroke-linecap', 'round');
      els.azimuthTicks.appendChild(line);
    }
  }

  function triggerReadoutPulse() {
    if (!els.abacusTotal || !els.azimuthHeading) return;
    els.abacusTotal.classList.add('is-pulsing');
    els.azimuthHeading.classList.add('is-pulsing');

    window.clearTimeout(pulseTimer);
    pulseTimer = window.setTimeout(() => {
      els.abacusTotal.classList.remove('is-pulsing');
      els.azimuthHeading.classList.remove('is-pulsing');
    }, 220);
  }

  function updateCompassAndReadouts(previewCounts) {
    const c = previewCounts || counts;
    const total = c.hundreds * 100 + c.tens * 10 + c.ones;
    const bearing = formatBearing(total);

    if (els.abacusTotal) {
      els.abacusTotal.textContent = String(total);
    }
    if (els.azimuthHeading) {
      els.azimuthHeading.textContent = bearing.text;
    }
    if (els.azimuthNeedle) {
      els.azimuthNeedle.setAttribute(
        'transform',
        `translate(130, 130) rotate(${bearing.deg})`
      );
    }
    if (els.azimuthArcPath) {
      els.azimuthArcPath.setAttribute('d', buildAzimuthArcPath(bearing.deg));
    }

    ROD_CONFIG.forEach(({ key, badgeId, readoutId }) => {
      const count = c[key];
      const badge = document.getElementById(badgeId);
      const chip = document.getElementById(readoutId);
      if (badge) badge.textContent = String(count);
      if (chip) chip.textContent = String(count);
    });
  }

  function renderRodBeads(rodKey) {
    const activeCount = counts[rodKey];
    const beadList = els.beads[rodKey] || [];

    beadList.forEach((bead) => {
      const idx = Number(bead.dataset.index);
      const isActive = idx <= activeCount;
      const y = getBeadBaseY(idx, isActive);

      bead.style.transform = `translate3d(0, ${y}px, 0)`;
      bead.classList.toggle('is-active', isActive);
      bead.setAttribute('aria-pressed', String(isActive));
    });
  }

  function setRodCount(rodKey, nextCount, options = {}) {
    const clamped = Math.max(0, Math.min(BEAD_COUNT, nextCount));
    const changed = counts[rodKey] !== clamped;
    counts[rodKey] = clamped;

    renderRodBeads(rodKey);
    updateCompassAndReadouts();

    if (changed) {
      triggerReadoutPulse();
      notifyChange();
      if (!options.silent) {
        const place = ROD_CONFIG.find((r) => r.key === rodKey)?.place || 1;
        window.CompassAbacus.Audio.playBeadClick(place >= 10);
      }
    }
  }

  function setValue(targetNumber, options = {}) {
    const clamped = Math.max(0, Math.min(999, Math.round(targetNumber)));
    counts.hundreds = Math.floor(clamped / 100);
    counts.tens = Math.floor((clamped % 100) / 10);
    counts.ones = clamped % 10;

    ROD_CONFIG.forEach(({ key }) => renderRodBeads(key));
    updateCompassAndReadouts();
    if (!options.silent) {
      triggerReadoutPulse();
    }
    notifyChange();
  }

  function attachBeadInteractions(bead, rodConfig) {
    const { key, label } = rodConfig;
    const beadIndex = Number(bead.dataset.index);

    bead.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      event.preventDefault();

      const track = els.rods[key];
      const activeAtStart = counts[key];
      const isBeadActive = beadIndex <= activeAtStart;

      const movingIndices = [];
      if (isBeadActive) {
        for (let i = beadIndex; i <= activeAtStart; i += 1) movingIndices.push(i);
      } else {
        for (let i = activeAtStart + 1; i <= beadIndex; i += 1) movingIndices.push(i);
      }

      const minDelta = isBeadActive ? 0 : -GAP_TRAVEL;
      const maxDelta = isBeadActive ? GAP_TRAVEL : 0;
      const startY = event.clientY;
      let clampedDy = 0;
      let hasDragged = false;
      let lastPreviewCount = activeAtStart;

      try {
        bead.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }

      const movingBeads = movingIndices
        .map((idx) => els.beads[key][idx - 1])
        .filter(Boolean);

      const onPointerMove = (moveEvent) => {
        const rawDy = moveEvent.clientY - startY;
        if (!hasDragged && Math.abs(rawDy) > DRAG_THRESHOLD_PX) {
          hasDragged = true;
          track.classList.add('is-rod-dragging');
          movingBeads.forEach((b) => b.classList.add('is-dragging'));
          if (els.dragStatusHint) {
            els.dragStatusHint.textContent = `Sliding ${label} beads...`;
          }
        }

        if (!hasDragged) return;

        clampedDy = Math.max(minDelta, Math.min(maxDelta, rawDy));
        movingBeads.forEach((b) => {
          const idx = Number(b.dataset.index);
          const baseY = getBeadBaseY(idx, isBeadActive);
          b.style.transform = `translate3d(0, ${baseY + clampedDy}px, 0)`;
        });

        const crossedMidpoint = Math.abs(clampedDy) >= GAP_TRAVEL * 0.45;
        const previewCount = crossedMidpoint
          ? isBeadActive
            ? beadIndex - 1
            : beadIndex
          : activeAtStart;

        if (previewCount !== lastPreviewCount) {
          lastPreviewCount = previewCount;
          updateCompassAndReadouts({ ...counts, [key]: previewCount });
        }
      };

      const finishInteraction = (endEvent) => {
        bead.removeEventListener('pointermove', onPointerMove);
        bead.removeEventListener('pointerup', finishInteraction);
        bead.removeEventListener('pointercancel', finishInteraction);

        track.classList.remove('is-rod-dragging');
        movingBeads.forEach((b) => b.classList.remove('is-dragging'));

        if (els.dragStatusHint) {
          els.dragStatusHint.textContent = 'Click or drag any bead';
        }

        const wasCancelled = endEvent.type === 'pointercancel';
        if (wasCancelled) {
          renderRodBeads(key);
          updateCompassAndReadouts();
          return;
        }

        let targetCount;
        if (!hasDragged) {
          // Clean click/tap toggles bead position
          targetCount = isBeadActive ? beadIndex - 1 : beadIndex;
        } else {
          const shouldSnap = Math.abs(clampedDy) >= GAP_TRAVEL * SNAP_RATIO;
          targetCount = shouldSnap
            ? isBeadActive
              ? beadIndex - 1
              : beadIndex
            : activeAtStart;
        }

        setRodCount(key, targetCount);
      };

      bead.addEventListener('pointermove', onPointerMove);
      bead.addEventListener('pointerup', finishInteraction);
      bead.addEventListener('pointercancel', finishInteraction);
    });

    bead.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const isActive = beadIndex <= counts[key];
        setRodCount(key, isActive ? beadIndex - 1 : beadIndex);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setRodCount(key, Math.min(BEAD_COUNT, counts[key] + 1));
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setRodCount(key, Math.max(0, counts[key] - 1));
      }
    });
  }

  function buildAllRods() {
    ROD_CONFIG.forEach((rodConfig) => {
      const track = document.getElementById(rodConfig.trackId);
      if (!track) return;

      els.rods[rodConfig.key] = track;
      els.beads[rodConfig.key] = [];

      // Preserve brass rod shaft element, clear only old beads
      track.querySelectorAll('.abacus-bead').forEach((node) => node.remove());

      for (let i = 1; i <= BEAD_COUNT; i += 1) {
        const bead = document.createElement('button');
        bead.type = 'button';
        bead.className = 'abacus-bead';
        bead.dataset.index = String(i);
        bead.textContent = String(i * rodConfig.place);
        bead.setAttribute(
          'aria-label',
          `${rodConfig.label} bead ${i}, value ${i * rodConfig.place}`
        );
        bead.setAttribute('aria-pressed', 'false');

        attachBeadInteractions(bead, rodConfig);
        track.appendChild(bead);
        els.beads[rodConfig.key].push(bead);
      }

      renderRodBeads(rodConfig.key);
    });
  }

  function setColumnMode(cols) {
    columnCount = cols === 2 ? 2 : 3;
    if (els.workbenchContainer) {
      els.workbenchContainer.classList.toggle('is-two-column', columnCount === 2);
    }
    if (columnCount === 2 && counts.hundreds !== 0) {
      setRodCount('hundreds', 0, { silent: true });
    }
  }

  function init() {
    els.workbenchContainer = document.getElementById('workbenchContainer');
    els.abacusTotal = document.getElementById('abacusTotal');
    els.azimuthHeading = document.getElementById('azimuthHeading');
    els.azimuthNeedle = document.getElementById('azimuthNeedle');
    els.azimuthArcPath = document.getElementById('azimuthArcPath');
    els.azimuthTicks = document.getElementById('azimuthTicks');
    els.dragStatusHint = document.getElementById('dragStatusHint');
    els.btnResetAbacus = document.getElementById('btnResetAbacus');

    renderDialTicks();
    buildAllRods();
    updateCompassAndReadouts();

    if (els.btnResetAbacus) {
      els.btnResetAbacus.addEventListener('click', () => {
        setValue(0);
        window.CompassAbacus.Audio.playChime(440, 0.12);
      });
    }

    document.querySelectorAll('.preset-btn[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.getAttribute('data-preset')) || 0;
        setValue(target);
        window.CompassAbacus.Audio.playChime(587.33, 0.14);
      });
    });
  }

  return {
    init,
    setValue,
    setColumnMode,
    onChange,
    getCounts: () => ({ ...counts }),
    getValue: () => counts.hundreds * 100 + counts.tens * 10 + counts.ones,
  };
})();
