// Feature: todo-list-life-dashboard, Property 1: Whitespace task rejection

'use strict';

const fc = require('fast-check');

// ---------------------------------------------------------------------------
// In-memory localStorage mock — runs in Node without a browser.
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

const { todoModule } = require('../js/app.js');
const { validate, addTask, getTasks, setTasks } = todoModule._test;

// ---------------------------------------------------------------------------
// Property 1: Whitespace task rejection
// For any non-empty string composed entirely of whitespace characters,
// validate() must return false and addTask() must not add an entry.
// Validates: Requirements 3.2
// ---------------------------------------------------------------------------
describe('Property 1: Whitespace task rejection', () => {
  beforeEach(() => {
    localStorageMock.clear();
    setTasks([]);
  });

  test('validate returns false and addTask leaves list unchanged for any whitespace-only string', () => {
    // **Validates: Requirements 3.2**
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(' ', '\t', '\n', '\r')).filter(s => s.length > 0),
        (whitespaceString) => {
          // Reset to a known empty state before each generated example
          setTasks([]);

          const beforeCount = getTasks().length; // always 0, but explicit

          // validate() must return false for whitespace-only input
          const isValid = validate(whitespaceString);

          // addTask() must not append any entry
          addTask(whitespaceString);
          const afterCount = getTasks().length;

          return isValid === false && afterCount === beforeCount;
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: todo-list-life-dashboard, Property 2: Edit with whitespace discards change

const { confirmEdit } = todoModule._test;

// ---------------------------------------------------------------------------
// Property 2: Edit with whitespace discards change
// For any existing task, confirming an edit with a whitespace-only string
// must leave that task's text unchanged (the edit is silently discarded).
// Validates: Requirements 3.5
// ---------------------------------------------------------------------------
describe('Property 2: Edit with whitespace discards change', () => {
  beforeEach(() => {
    localStorageMock.clear();
    setTasks([]);
  });

  test('confirmEdit with whitespace-only input leaves task text unchanged', () => {
    // **Validates: Requirements 3.5**
    fc.assert(
      fc.property(
        fc.record({ id: fc.uuid(), text: fc.string({ minLength: 1 }), completed: fc.boolean() }),
        fc.stringOf(fc.constantFrom(' ', '\t', '\n')).filter(s => s.length > 0),
        (task, wsInput) => {
          setTasks([task]);
          confirmEdit(task.id, wsInput);
          return getTasks()[0].text === task.text;
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: todo-list-life-dashboard, Property 5: Task toggle is an involution

const { toggleTask } = todoModule._test;

// ---------------------------------------------------------------------------
// Property 5: Task toggle is an involution
// For any task record, toggling the completion status twice must restore the
// `completed` field to its original value.
// Validates: Requirements 3.6
// ---------------------------------------------------------------------------
describe('Property 5: Task toggle is an involution', () => {
  beforeEach(() => {
    localStorageMock.clear();
    setTasks([]);
  });

  test('toggling a task twice returns completed to its original value', () => {
    // **Validates: Requirements 3.6**
    fc.assert(
      fc.property(
        fc.record({ id: fc.uuid(), text: fc.string({ minLength: 1 }), completed: fc.boolean() }),
        (task) => {
          setTasks([task]);
          toggleTask(task.id);
          toggleTask(task.id);
          return getTasks()[0].completed === task.completed;
        }
      ),
      { numRuns: 100 }
    );
  });
});
