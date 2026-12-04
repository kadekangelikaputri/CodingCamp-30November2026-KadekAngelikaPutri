// Feature: todo-list-life-dashboard, Property 4: link list persistence round-trip
// Validates: Requirements 4.6, 4.7, 5.2, 5.3

'use strict';

const fc = require('fast-check');

// ---------------------------------------------------------------------------
// In-memory localStorage mock (identical pattern to property3 mock so the
// two test files can coexist without conflict — each test resets the store).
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
// Deep-equality helper: two arrays of Link objects are equal when every entry
// has the same id, label, and url in the same order.
// ---------------------------------------------------------------------------
function deepEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  return a.every((item, i) =>
    item.id === b[i].id &&
    item.label === b[i].label &&
    item.url === b[i].url
  );
}

// ---------------------------------------------------------------------------
// Property 4 — Link list persistence round-trip
// For any array of Link objects, saveLinks → loadLinks must reproduce the
// exact same array (element-wise equal on id, label, url).
// ---------------------------------------------------------------------------
describe('Property 4: Link list persistence round-trip', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  test('saveLinks then loadLinks returns element-wise equal array', () => {
    // **Validates: Requirements 4.6, 4.7, 5.2, 5.3**
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            label: fc.string({ minLength: 1 }),
            url: fc
              .oneof(fc.constant('http://'), fc.constant('https://'))
              .chain(prefix =>
                fc.string({ minLength: 1 }).map(rest => prefix + rest)
              ),
          })
        ),
        (links) => {
          localStorageMock.clear(); // isolate each generated example
          storageModule.saveLinks(links);
          return deepEqual(storageModule.loadLinks(), links);
        }
      ),
      { numRuns: 100 }
    );
  });
});
