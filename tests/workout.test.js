const test = require('node:test');
const assert = require('node:assert/strict');
const { start, step, nextSets } = require('../assets/workout.js');

test('starts on set two and saves each set separately', () => {
  const initial = start();
  const heavier = step(initial, 'kg+');
  assert.equal(heavier.kg, 82.5);
  assert.equal(heavier.reps, 9);
  const rest = step(step(heavier, 'reps+'), 'log', 1000);
  assert.deepEqual(rest.sets, [{ kg: 80, reps: 10 }, { kg: 82.5, reps: 10 }]);
  assert.deepEqual(initial, start());
  assert.equal(rest.phase, 'rest');
  const third = step(rest, 'skip', 2000);
  assert.equal(third.phase, 'set');
  assert.equal(third.kg, 80);
  assert.equal(third.reps, 10);
  assert.equal(third.until, 0);
  const feedback = step(step(third, 'reps-'), 'log', 4000);
  assert.equal(feedback.phase, 'volume');
  assert.deepEqual(feedback.sets[2], { kg: 80, reps: 9 });
});

test('weight and reps stay within Watch limits and a load change updates reps', () => {
  function repeat(action) {
    let state = start();
    for (let i = 0; i < 1000; i++) state = step(state, action);
    return state;
  }
  assert.equal(repeat('kg+').kg, 2000);
  assert.equal(repeat('kg-').kg, 0);
  assert.equal(repeat('reps+').reps, 999);
  assert.equal(repeat('reps-').reps, 1);
  const lighter = step(step(start(), 'reps-'), 'kg-');
  assert.equal(lighter.reps, 11);
  assert.equal(step(lighter, 'kg+').reps, 10);
});

test('rest uses a deadline, including when the tab sleeps or a tap arrives late', () => {
  const rest = step(start(), 'log', 7300);
  assert.equal(rest.until, 127300);
  const longer = step(rest, 'add', 50000);
  assert.equal(longer.until, 157300);
  assert.equal(longer.started, 7300);
  assert.equal(step(longer, 'tick', 157299), longer);
  assert.equal(step(longer, 'tick', 157300).phase, 'set');
  assert.equal(step(longer, 'tick', 200000).until, 0);
  assert.equal(step(rest, 'add', 127300).phase, 'set');
});

test('set three goes straight to chest volume, and reset starts a fresh preview', () => {
  const volume = step(step(step(start(), 'log'), 'skip'), 'log');
  assert.equal(volume.phase, 'volume');
  const result = step(volume, 'volume:3');
  assert.equal(result.phase, 'result');
  assert.equal(result.volume, 3);
  assert.equal(nextSets(result.volume), 4);
  for (const state of [start(), step(start(), 'log'), volume, result]) {
    assert.deepEqual(step(state, 'reset'), start());
  }
});

test('all four volume answers follow the one-exercise Focus rule', () => {
  // Far too little, a bit too little, just right, too much.
  assert.deepEqual([0, 3, 1, 2].map(volume => nextSets(volume)), [4, 4, 3, 2]);
});

test('double taps, out-of-order controls and malformed choices do nothing', () => {
  const rest = step(start(), 'log');
  const volume = step(step(rest, 'skip'), 'log');
  const result = step(volume, 'volume:1');
  for (const [state, actions] of [
    [start(), ['tick', 'skip', 'volume:3', 'add']],
    [rest, ['log', 'kg+', 'reps-', 'volume:0']],
    [volume, ['log', 'pump:2', 'volume:', 'volume:03', 'volume:4', 'volume:-1']],
    [result, ['log', 'kg-', 'volume:0', 'reset:now']]
  ]) {
    for (const action of actions) assert.equal(step(state, action), state);
  }
});

test('undo cancels rest and reopens the logged weight and reps, including after a skip or timeout', () => {
  const edited = step(step(start(), 'kg+'), 'reps-');
  const rest = step(step(edited, 'log', 100), 'add', 200);
  for (const state of [rest, step(rest, 'skip'), step(rest, 'tick', rest.until)]) {
    const reopened = step(state, 'undo');
    assert.deepEqual(reopened, edited);
    assert.equal(step(reopened, 'tick', rest.until), reopened);
    assert.equal(step(reopened, 'undo'), reopened);
    assert.equal(step(reopened, 'log', 500).until, 120500);
  }
});

test('undo from feedback edits the third set and asks again before the plan is shown', () => {
  const third = step(step(step(start(), 'log'), 'skip'), 'reps-');
  const volume = step(third, 'log');
  const restored = step(volume, 'undo');
  assert.deepEqual(restored, third);
  const corrected = step(step(restored, 'reps+'), 'log');
  assert.equal(corrected.sets.length, 3);
  assert.equal(corrected.sets[2].reps, 10);
  assert.equal(corrected.phase, 'volume');
  const result = step(corrected, 'volume:2');
  assert.equal(step(result, 'undo'), result);
});
