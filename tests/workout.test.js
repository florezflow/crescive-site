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
  assert.equal(feedback.phase, 'pump');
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

test('the exercise answer precedes chest volume, and reset starts a fresh preview', () => {
  const pump = step(step(step(start(), 'log'), 'skip'), 'log');
  const volume = step(pump, 'pump:0');
  assert.equal(volume.phase, 'volume');
  assert.equal(volume.pump, 0);
  const result = step(volume, 'volume:3');
  assert.equal(result.phase, 'result');
  assert.equal(result.volume, 3);
  assert.equal(nextSets(result.pump, result.volume), 4);
  for (const state of [start(), step(start(), 'log'), pump, volume, result]) {
    assert.deepEqual(step(state, 'reset'), start());
  }
});

test('all sixteen answer pairs follow the one-exercise Focus rule', () => {
  for (const pump of [0, 1, 2, 3]) {
    const expected = pump === 3 ? [3, 3, 3, 2] : [4, 4, 3, 2];
    assert.deepEqual([0, 3, 1, 2].map(volume => nextSets(pump, volume)), expected);
  }
});

test('double taps, out-of-order controls and malformed choices do nothing', () => {
  const rest = step(start(), 'log');
  const pump = step(step(rest, 'skip'), 'log');
  const volume = step(pump, 'pump:2');
  const result = step(volume, 'volume:1');
  for (const [state, actions] of [
    [start(), ['tick', 'skip', 'pump:2', 'volume:3', 'add']],
    [rest, ['log', 'kg+', 'reps-', 'pump:0']],
    [pump, ['log', 'volume:0', 'pump:4', 'pump:-1']],
    [volume, ['pump:2', 'volume:', 'volume:03', 'volume:5']],
    [result, ['log', 'kg-', 'volume:0', 'reset:now']]
  ]) {
    for (const action of actions) assert.equal(step(state, action), state);
  }
});
