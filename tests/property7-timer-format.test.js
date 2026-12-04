// Feature: todo-list-life-dashboard, Property 7: Timer format is always MM:SS

'use strict';

const fc = require('fast-check');
const { timerModule } = require('../js/app.js');

const { formatTime } = timerModule;

// **Validates: Requirements 2.1, 2.3**
//
// Property 7: Timer format is always MM:SS
// For any integer in [0, 1500], formatTime must return a string matching
// the pattern ^\d{2}:\d{2}$ — always exactly two digits, colon, two digits.

const MM_SS_PATTERN = /^\d{2}:\d{2}$/;

test('Property 7 — formatTime returns MM:SS pattern for every value in [0, 1500]', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 1500 }),
      (seconds) => MM_SS_PATTERN.test(formatTime(seconds))
    ),
    { numRuns: 1500 }
  );
});
