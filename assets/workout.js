// Upper A, one chest exercise, three sets. A regular training week with
// Focus priority and automatic set changes enabled (ProgressionKit defaults).
const Workout = (() => {
  const target = { kg: 80, reps: 10 };

  function start() {
    return { phase: 'set', ...target, sets: [{ ...target }], started: 0, until: 0, volume: null };
  }

  // Both open sets follow last week's 77.5 kg × 10. As on the Watch,
  // selecting a new load refreshes the rep suggestion before manual edits.
  function targetReps(kg) {
    if (kg === 0) return 11;
    const estimatedMax = 77.5 * (1 + 10 / 30);
    const capacity = Math.round(30 * (estimatedMax / kg - 1) + 1e-9);
    return Math.max(1, Math.min(999, capacity + 1));
  }

  // Progression.setChanges for the only chest exercise in the day. The app asks
  // it for the volume alone (WeekPlanner.asksPump). Raw values in display order
  // are 0 (far too little), 3, 1, 2 (too much).
  function nextSets(volume) {
    if (volume === 2) return 2;
    return volume === 0 || volume === 3 ? 4 : 3;
  }

  // A single clock supplied by the caller keeps both devices in sync and
  // lets the guided tour use its own timeline, independent of the live demo.
  function step(state, action, nowMs = 0) {
    if (action === 'reset') return start();

    // Set one is the starting point of the demo. Only reopen a set the visitor logged.
    if (action === 'undo' && state.sets.length > 1 && state.phase !== 'result') {
      return { ...state, ...state.sets.at(-1), sets: state.sets.slice(0, -1),
        phase: 'set', started: 0, until: 0 };
    }

    if (state.phase === 'set') {
      if (action === 'kg+' || action === 'kg-') {
        const kg = Math.max(0, Math.min(2000, state.kg + (action === 'kg+' ? 2.5 : -2.5)));
        return kg === state.kg ? state : { ...state, kg, reps: targetReps(kg) };
      }
      if (action === 'reps+' || action === 'reps-') {
        const reps = Math.max(1, Math.min(999, state.reps + (action === 'reps+' ? 1 : -1)));
        return { ...state, reps };
      }
      if (action === 'log') {
        const sets = [...state.sets, { kg: state.kg, reps: state.reps }];
        if (sets.length === 3) return { ...state, sets, phase: 'volume' };
        return { ...state, sets, ...target, phase: 'rest', started: nowMs, until: nowMs + 120000 };
      }
    }

    if (state.phase === 'rest') {
      if (action === 'skip' || ((action === 'tick' || action === 'add') && nowMs >= state.until)) {
        return { ...state, phase: 'set', started: 0, until: 0 };
      }
      if (action === 'add') return { ...state, until: state.until + 30000 };
    }

    if (state.phase === 'volume' && /^volume:[0-3]$/.test(action)) {
      return { ...state, volume: Number(action.at(-1)), phase: 'result' };
    }
    return state;
  }

  return { start, step, nextSets };
})();

if (typeof window !== 'undefined') window.Workout = Workout;
if (typeof module !== 'undefined') module.exports = Workout;
