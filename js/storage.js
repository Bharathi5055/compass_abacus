/**
 * Storage module for persisting player settings in localStorage.
 */
window.CompassAbacus = window.CompassAbacus || {};

window.CompassAbacus.Storage = (function () {
  const STORAGE_KEY = 'compass_abacus_v1_settings';

  const DEFAULT_SETTINGS = Object.freeze({
    soundEnabled: true,
    showBeadValues: true,
    reducedMotion: false,
    difficulty: 'easy',
  });

  const VALID_DIFFICULTIES = new Set(['easy', 'normal', 'hard']);

  function loadSettings() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_SETTINGS };
      }
      const parsed = JSON.parse(raw);
      return {
        soundEnabled:
          typeof parsed.soundEnabled === 'boolean'
            ? parsed.soundEnabled
            : DEFAULT_SETTINGS.soundEnabled,
        showBeadValues:
          typeof parsed.showBeadValues === 'boolean'
            ? parsed.showBeadValues
            : DEFAULT_SETTINGS.showBeadValues,
        reducedMotion:
          typeof parsed.reducedMotion === 'boolean'
            ? parsed.reducedMotion
            : DEFAULT_SETTINGS.reducedMotion,
        difficulty: VALID_DIFFICULTIES.has(parsed.difficulty)
          ? parsed.difficulty
          : DEFAULT_SETTINGS.difficulty,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or private-mode failures gracefully.
    }
  }

  function resetSettings() {
    const defaults = { ...DEFAULT_SETTINGS };
    saveSettings(defaults);
    return defaults;
  }

  return {
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    resetSettings,
  };
})();
