// Cross-platform OS power & lock-screen watcher (macOS, Windows, Linux).
// Suspends background simulation on system sleep/screen-lock and enables eco cadence on battery.
function createPowerWatcher(onChange, powerMonitor = require('electron').powerMonitor) {
  const blocks = new Set();
  let onBattery = false;

  try {
    if (powerMonitor && typeof powerMonitor.isOnBatteryPower === 'function') {
      onBattery = !!powerMonitor.isOnBatteryPower();
    }
  } catch {}

  const getState = () => ({ suspended: blocks.size > 0, onBattery });
  const emit = () => onChange?.(getState());
  const block = key => { blocks.add(key); emit(); };
  const unblock = key => { blocks.delete(key); emit(); };
  const handlers = {
    suspend: () => block('sleep'),
    resume: () => unblock('sleep'),
    'lock-screen': () => block('lock'),
    'unlock-screen': () => unblock('lock'),
    'on-battery': () => { onBattery = true; emit(); },
    'on-ac': () => { onBattery = false; emit(); },
  };

  if (powerMonitor && typeof powerMonitor.on === 'function') {
    for (const [evt, fn] of Object.entries(handlers)) {
      powerMonitor.on(evt, fn);
    }
  }

  return {
    getState,
    dispose() {
      if (powerMonitor && typeof powerMonitor.removeListener === 'function') {
        for (const [evt, fn] of Object.entries(handlers)) {
          powerMonitor.removeListener(evt, fn);
        }
      }
    },
  };
}

module.exports = { createPowerWatcher };
