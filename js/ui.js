/**
 * UI controller for screens, modals, settings bindings, and the Level 1 abacus deck.
 */
window.CompassAbacus = window.CompassAbacus || {};

window.CompassAbacus.UI = (function () {
  const DIFFICULTY_LABELS = {
    easy: 'Deckhand (Easy)',
    normal: 'Navigator (Medium)',
    hard: 'Captain (Hard)',
  };

  let state = {
    settings: null,
    selectedHomeLevel: '1',
    activeModal: null,
    lastFocusedEl: null,
  };

  const els = {};

  function cacheElements() {
    els.homeScreen = document.getElementById('homeScreen');
    els.voyageScreen = document.getElementById('voyageScreen');

    els.homeLevelBanner = document.getElementById('homeLevelBanner');
    els.homeSelectL1 = document.getElementById('homeSelectL1');
    els.homeSelectL2 = document.getElementById('homeSelectL2');
    els.homeSelectAdd = document.getElementById('homeSelectAdd');
    els.homeSelectMaster = document.getElementById('homeSelectMaster');
    els.homeSelectCols = document.getElementById('homeSelectCols');
    els.homeSelectTwoDigitAdd = document.getElementById('homeSelectTwoDigitAdd');
    els.homeSelectColAccuracy = document.getElementById('homeSelectColAccuracy');
    els.homeSelectSubBasics = document.getElementById('homeSelectSubBasics');
    els.homeSelectSubChallenge = document.getElementById('homeSelectSubChallenge');
    els.homeSelectDeclinationStorm = document.getElementById('homeSelectDeclinationStorm');
    els.homeSelectThreeNumberAdd = document.getElementById('homeSelectThreeNumberAdd');
    els.readinessStage = document.getElementById('readinessStage');

    els.btnPlayGame = document.getElementById('btnPlayGame');
    els.btnInstructions = document.getElementById('btnInstructions');
    els.btnSettings = document.getElementById('btnSettings');
    els.btnBackHome = document.getElementById('btnBackHome');
    els.btnQuickSound = document.getElementById('btnQuickSound');

    els.instructionsModal = document.getElementById('instructionsModal');
    els.settingsModal = document.getElementById('settingsModal');

    els.settingSound = document.getElementById('settingSound');
    els.settingHints = document.getElementById('settingHints');
    els.settingReducedMotion = document.getElementById('settingReducedMotion');
    els.settingDifficulty = document.getElementById('settingDifficulty');
    els.btnResetSettings = document.getElementById('btnResetSettings');

    els.readinessDifficulty = document.getElementById('readinessDifficulty');
    els.readinessAudio = document.getElementById('readinessAudio');
  }

  function applySettings(settings) {
    state.settings = settings;

    window.CompassAbacus.Audio.setEnabled(settings.soundEnabled);
    window.CompassAbacus.Compass.setReducedMotion(settings.reducedMotion);

    document.body.classList.toggle('reduced-motion', settings.reducedMotion);
    document.body.classList.toggle('hide-bead-values', !settings.showBeadValues);

    if (els.settingSound) els.settingSound.checked = settings.soundEnabled;
    if (els.settingHints) els.settingHints.checked = settings.showBeadValues;
    if (els.settingReducedMotion) els.settingReducedMotion.checked = settings.reducedMotion;
    if (els.settingDifficulty) els.settingDifficulty.value = settings.difficulty;

    if (els.readinessDifficulty) {
      els.readinessDifficulty.textContent =
        DIFFICULTY_LABELS[settings.difficulty] || DIFFICULTY_LABELS.easy;
    }
    if (els.readinessAudio) {
      els.readinessAudio.textContent = settings.soundEnabled ? 'On' : 'Muted';
    }
    if (els.btnQuickSound) {
      els.btnQuickSound.classList.toggle('is-muted', !settings.soundEnabled);
      els.btnQuickSound.setAttribute('aria-pressed', String(!settings.soundEnabled));
    }
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    state.lastFocusedEl = document.activeElement;
    state.activeModal = modalEl;
    modalEl.hidden = false;

    const firstFocusable = modalEl.querySelector('button, select, input');
    if (firstFocusable) {
      firstFocusable.focus();
    }
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = true;
    state.activeModal = null;

    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      state.lastFocusedEl.focus();
      state.lastFocusedEl = null;
    }
  }

  function showScreen(target) {
    const showVoyage = target === 'voyage';
    els.homeScreen.hidden = showVoyage;
    els.voyageScreen.hidden = !showVoyage;

    if (showVoyage) {
      els.btnBackHome.focus();
    } else {
      els.btnPlayGame.focus();
    }
  }

  const HOME_LEVEL_META = {
    '1': {
      banner: 'Level 1 \u2022 The First Voyage',
      stage: 'Level 1 Ready',
    },
    '2': {
      banner: 'Level 2 \u2022 Bead Navigation',
      stage: 'Level 2 Ready',
    },
    addition: {
      banner: 'Level 2 \u2022 Basic Addition',
      stage: 'Addition Ready',
    },
    master: {
      banner: 'Level 2 \u2022 Addition Master',
      stage: 'Master Ready',
    },
    columns: {
      banner: 'Level 3 \u2022 The Column Challenge',
      stage: 'Level 3 Ready',
    },
    twoDigitAdd: {
      banner: 'Level 3 \u2022 Two-Digit Addition',
      stage: '2-Digit Add Ready',
    },
    columnAccuracy: {
      banner: 'Level 3 \u2022 Column Accuracy',
      stage: 'Accuracy Ready',
    },
    subtractionBasics: {
      banner: 'Level 4 \u2022 Storm Approaching',
      stage: 'Level 4 Ready',
    },
    subtractionChallenge: {
      banner: 'Level 4 \u2022 Subtraction Challenge',
      stage: '2-Digit Sub Ready',
    },
    declinationStorm: {
      banner: 'Level 4 \u2022 First Declination Storm',
      stage: 'Storm Ready',
    },
    threeNumberAdd: {
      banner: 'Level 5 \u2022 Declination Shift',
      stage: 'Level 5 Ready',
    },
  };

  function selectHomeLevel(level) {
    const key = HOME_LEVEL_META[String(level)] ? String(level) : '1';
    state.selectedHomeLevel = key;

    [
      [els.homeSelectL1, '1'],
      [els.homeSelectL2, '2'],
      [els.homeSelectAdd, 'addition'],
      [els.homeSelectMaster, 'master'],
      [els.homeSelectCols, 'columns'],
      [els.homeSelectTwoDigitAdd, 'twoDigitAdd'],
      [els.homeSelectColAccuracy, 'columnAccuracy'],
      [els.homeSelectSubBasics, 'subtractionBasics'],
      [els.homeSelectSubChallenge, 'subtractionChallenge'],
      [els.homeSelectDeclinationStorm, 'declinationStorm'],
      [els.homeSelectThreeNumberAdd, 'threeNumberAdd'],
    ].forEach(([btn, btnKey]) => {
      if (!btn) return;
      const isSelected = key === btnKey;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-checked', String(isSelected));
    });

    if (els.homeLevelBanner) {
      els.homeLevelBanner.textContent = HOME_LEVEL_META[key].banner;
    }
    if (els.readinessStage) {
      els.readinessStage.textContent = HOME_LEVEL_META[key].stage;
    }
  }

  function bindEvents() {
    const { Audio, Storage } = window.CompassAbacus;

    if (els.homeSelectL1) {
      els.homeSelectL1.addEventListener('click', () => {
        Audio.playChime(523.25, 0.1);
        selectHomeLevel('1');
      });
    }

    if (els.homeSelectL2) {
      els.homeSelectL2.addEventListener('click', () => {
        Audio.playChime(587.33, 0.1);
        selectHomeLevel('2');
      });
    }

    if (els.homeSelectAdd) {
      els.homeSelectAdd.addEventListener('click', () => {
        Audio.playChime(659.25, 0.1);
        selectHomeLevel('addition');
      });
    }

    if (els.homeSelectMaster) {
      els.homeSelectMaster.addEventListener('click', () => {
        Audio.playChime(739.99, 0.1);
        selectHomeLevel('master');
      });
    }

    if (els.homeSelectCols) {
      els.homeSelectCols.addEventListener('click', () => {
        Audio.playChime(783.99, 0.1);
        selectHomeLevel('columns');
      });
    }

    if (els.homeSelectTwoDigitAdd) {
      els.homeSelectTwoDigitAdd.addEventListener('click', () => {
        Audio.playChime(830.61, 0.1);
        selectHomeLevel('twoDigitAdd');
      });
    }

    if (els.homeSelectColAccuracy) {
      els.homeSelectColAccuracy.addEventListener('click', () => {
        Audio.playChime(880, 0.1);
        selectHomeLevel('columnAccuracy');
      });
    }

    if (els.homeSelectSubBasics) {
      els.homeSelectSubBasics.addEventListener('click', () => {
        Audio.playChime(440, 0.12);
        selectHomeLevel('subtractionBasics');
      });
    }

    if (els.homeSelectSubChallenge) {
      els.homeSelectSubChallenge.addEventListener('click', () => {
        Audio.playChime(493.88, 0.12);
        selectHomeLevel('subtractionChallenge');
      });
    }

    if (els.homeSelectDeclinationStorm) {
      els.homeSelectDeclinationStorm.addEventListener('click', () => {
        Audio.playChime(587.33, 0.12);
        selectHomeLevel('declinationStorm');
      });
    }

    if (els.homeSelectThreeNumberAdd) {
      els.homeSelectThreeNumberAdd.addEventListener('click', () => {
        Audio.playChime(659.25, 0.12);
        selectHomeLevel('threeNumberAdd');
      });
    }

    els.btnPlayGame.addEventListener('click', () => {
      Audio.playChime(659.25, 0.16);
      if (window.CompassAbacus.Challenge) {
        const challengeState = window.CompassAbacus.Challenge.getState();
        if (
          challengeState.completed ||
          challengeState.level !== state.selectedHomeLevel ||
          challengeState.questions.length === 0
        ) {
          window.CompassAbacus.Challenge.startNewSession(state.selectedHomeLevel);
        } else {
          window.CompassAbacus.Challenge.resumeStormEffects();
        }
      }
      showScreen('voyage');
    });

    els.btnBackHome.addEventListener('click', () => {
      Audio.playChime(493.88, 0.12);
      if (window.CompassAbacus.Challenge) {
        window.CompassAbacus.Challenge.pauseStormEffects();
      }
      showScreen('home');
    });

    els.btnInstructions.addEventListener('click', () => {
      Audio.playChime(587.33, 0.12);
      openModal(els.instructionsModal);
    });

    els.btnSettings.addEventListener('click', () => {
      Audio.playChime(523.25, 0.12);
      openModal(els.settingsModal);
    });

    els.btnQuickSound.addEventListener('click', () => {
      const updated = {
        ...state.settings,
        soundEnabled: !state.settings.soundEnabled,
      };
      Storage.saveSettings(updated);
      applySettings(updated);
      if (updated.soundEnabled) {
        Audio.playChime(659.25, 0.12);
      }
    });

    // Close modal buttons and backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.playChime(440, 0.1);
        const modalId = btn.getAttribute('data-close-modal');
        closeModal(document.getElementById(modalId));
      });
    });

    [els.instructionsModal, els.settingsModal].forEach((modal) => {
      if (!modal) return;
      modal.addEventListener('click', (event) => {
        if (event.target === modal) {
          closeModal(modal);
        }
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.activeModal) {
        closeModal(state.activeModal);
      }
    });

    // Settings form bindings
    const updateFromForm = () => {
      const updated = {
        soundEnabled: els.settingSound.checked,
        showBeadValues: els.settingHints.checked,
        reducedMotion: els.settingReducedMotion.checked,
        difficulty: els.settingDifficulty.value,
      };
      Storage.saveSettings(updated);
      applySettings(updated);
      Audio.playChime(587.33, 0.1);
    };

    els.settingSound.addEventListener('change', updateFromForm);
    els.settingHints.addEventListener('change', updateFromForm);
    els.settingReducedMotion.addEventListener('change', updateFromForm);
    els.settingDifficulty.addEventListener('change', updateFromForm);

    els.btnResetSettings.addEventListener('click', () => {
      const defaults = Storage.resetSettings();
      applySettings(defaults);
      Audio.playChime(523.25, 0.12);
    });
  }

  function init(initialSettings) {
    cacheElements();
    applySettings(initialSettings);
    bindEvents();
  }

  return {
    init,
  };
})();
