// Feature: todo-list-life-dashboard, Property 3: task list persistence round-trip
// Validates: Requirements 3.8, 3.9, 5.1, 5.3

'use strict';

const fc = require('fast-check');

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

// ---------------------------------------------------------------------------
// Deep-equality helper: two arrays of Task objects are equal when every entry
// has the same id, text, and completed in the same order.
// ---------------------------------------------------------------------------
function deepEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  return a.every((item, i) =>
    item.id === b[i].id &&
    item.text === b[i].text &&
    item.completed === b[i].completed
  );
}

// ---------------------------------------------------------------------------
// Property 3 — Task list persistence round-trip
// For any array of Task objects, saveTasks → loadTasks must reproduce the
// exact same array (element-wise equal on id, text, completed).
// ---------------------------------------------------------------------------
describe('Property 3: Task list persistence round-trip', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  test('saveTasks then loadTasks returns element-wise equal array', () => {
    // **Validates: Requirements 3.8, 3.9, 5.1, 5.3**
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            text: fc.string({ minLength: 1 }),
            completed: fc.boolean(),
          })
        ),
        (tasks) => {
          localStorageMock.clear(); // isolate each generated example
          storageModule.saveTasks(tasks);
          return deepEqual(storageModule.loadTasks(), tasks);
        }
      ),
      { numRuns: 100 }
    );
  });
});
