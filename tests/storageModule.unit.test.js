// Unit tests for storageModule
// Validates: Requirements 5.4, 5.5

'use strict';

// ---------------------------------------------------------------------------
// In-memory localStorage mock — runs in Node without a browser.
// Each test clears the store to prevent cross-test contamination.
// ---------------------------------------------------------------------------
const localStorageMock = (() => {
  let store = {};
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      store[key] = String(value);
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    },
  };
})();

global.localStorage = localStorageMock;

// Load storageModule after the mock is in place so it picks up the global.
const { storageModule } = require('../js/app.js');

const STORAGE_KEY_TASKS = 'dashboard_tasks';

describe('storageModule unit tests', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.restoreAllMocks();
  });

  // -------------------------------------------------------------------------
  // loadTasks()
  // -------------------------------------------------------------------------

  test('loadTasks() returns [] when no key is set in localStorage', () => {
    // Key is absent — getItem returns null
    const result = storageModule.loadTasks();
    expect(result).toEqual([]);
  });

  test('loadTasks() returns [] and calls console.error when stored JSON is malformed', () => {
    // Plant malformed JSON directly in the mock store
    localStorageMock.setItem(STORAGE_KEY_TASKS, 'not-valid-json{{{');
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const result = storageModule.loadTasks();

    expect(result).toEqual([]);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  // -------------------------------------------------------------------------
  // saveTasks() + loadTasks() round-trip
  // -------------------------------------------------------------------------

  test('saveTasks([]) then loadTasks() returns []', () => {
    storageModule.saveTasks([]);
    const result = storageModule.loadTasks();
    expect(result).toEqual([]);
  });
});
