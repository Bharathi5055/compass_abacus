/**
 * Entry point for Compass Abacus: Level 1 - The First Voyage.
 */
document.addEventListener('DOMContentLoaded', () => {
  const { Storage, Compass, Abacus, Challenge, UI } = window.CompassAbacus;

  const settings = Storage.loadSettings();
  Compass.init();
  Abacus.init();
  Challenge.init();
  UI.init(settings);
});
