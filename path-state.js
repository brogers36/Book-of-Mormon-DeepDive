/* DeepDive guided-path progress storage.
   Shared by index.html and tests/path-state.test.mjs. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PathState = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var TYPE_KEY = 'bom-deepdive-path-type-v1';
  var STEP_KEY = 'bom-deepdive-path-v1';
  function read(storage, key) { try { return storage.getItem(key); } catch (e) { return null; } }
  function write(storage, key, value) { try { storage.setItem(key, String(value)); } catch (e) {} }
  function normalizeType(type) { return type === 'social' ? 'social' : 'personal'; }
  function clampStep(step, length) {
    var n = Math.floor(Number(step));
    if (!isFinite(n)) n = 0;
    var last = Math.max(0, (Number(length) - 1) || 0);
    return Math.min(last, Math.max(0, n));
  }
  function restore(storage, lengths) {
    lengths = lengths || {};
    var type = normalizeType(read(storage, TYPE_KEY));
    var step = clampStep(read(storage, STEP_KEY), lengths[type]);
    return { type: type, step: step };
  }
  function saveSwitch(storage, type) {
    type = normalizeType(type);
    write(storage, TYPE_KEY, type);
    write(storage, STEP_KEY, 0);
    return { type: type, step: 0 };
  }
  return {
    TYPE_KEY: TYPE_KEY,
    STEP_KEY: STEP_KEY,
    normalizeType: normalizeType,
    clampStep: clampStep,
    restore: restore,
    saveSwitch: saveSwitch
  };
});
