import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const PathState = createRequire(import.meta.url)('../path-state.js');
const LENGTHS = { personal: 6, social: 5 };

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem(key) { return Object.hasOwn(data, key) ? data[key] : null; },
    setItem(key, value) { data[key] = String(value); }
  };
}

test('starts on the personal path at stop 1 when nothing is saved', () => {
  assert.deepEqual(PathState.restore(memoryStorage(), LENGTHS), { type: 'personal', step: 0 });
});

test('restores the selected path and stop after a reload', () => {
  const storage = memoryStorage();
  PathState.saveSwitch(storage, 'social');
  storage.setItem(PathState.STEP_KEY, '2');
  assert.deepEqual(PathState.restore(storage, LENGTHS), { type: 'social', step: 2 });
});

test('switching path saves the choice and resets the stop to 1', () => {
  const storage = memoryStorage({ [PathState.STEP_KEY]: '4', [PathState.TYPE_KEY]: 'personal' });
  const result = PathState.saveSwitch(storage, 'social');
  assert.deepEqual(result, { type: 'social', step: 0 });
  assert.equal(storage.getItem(PathState.TYPE_KEY), 'social');
  assert.equal(storage.getItem(PathState.STEP_KEY), '0');
  assert.deepEqual(PathState.restore(storage, LENGTHS), { type: 'social', step: 0 });
});

test('clamps a saved stop inside the selected path', () => {
  assert.deepEqual(PathState.restore(memoryStorage({ [PathState.TYPE_KEY]: 'social', [PathState.STEP_KEY]: '9' }), LENGTHS), { type: 'social', step: 4 });
  assert.deepEqual(PathState.restore(memoryStorage({ [PathState.STEP_KEY]: '-3' }), LENGTHS), { type: 'personal', step: 0 });
  assert.deepEqual(PathState.restore(memoryStorage({ [PathState.STEP_KEY]: 'abc' }), LENGTHS), { type: 'personal', step: 0 });
});

test('an unknown saved path falls back to the personal path', () => {
  assert.deepEqual(PathState.restore(memoryStorage({ [PathState.TYPE_KEY]: 'other', [PathState.STEP_KEY]: '3' }), LENGTHS), { type: 'personal', step: 3 });
});

test('blocked storage does not stop the path from working', () => {
  const blocked = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); }
  };
  assert.deepEqual(PathState.restore(blocked, LENGTHS), { type: 'personal', step: 0 });
  assert.deepEqual(PathState.saveSwitch(blocked, 'social'), { type: 'social', step: 0 });
});
