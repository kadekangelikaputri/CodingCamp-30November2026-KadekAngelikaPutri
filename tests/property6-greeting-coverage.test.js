// Feature: todo-list-life-dashboard, Property 6: greeting covers all 24 hours

'use strict';

const fc = require('fast-check');
const { greetingModule } = require('../js/app.js');

const { formatGreeting } = greetingModule;

// **Validates: Requirements 1.4, 1.5, 1.6, 1.7**
//
// Property 6: Greeting covers all 24 hours
// For every integer hour in [0, 23], formatGreeting(hour) must return
// exactly one of the four valid greetings — no hour is left unhandled.

const VALID_GREETINGS = new Set([
  'Good Morning',
  'Good Afternoon',
  'Good Evening',
  'Good Night',
]);

test('Property 6 — formatGreeting returns a valid greeting for every hour (0–23)', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 23 }),
      (hour) => VALID_GREETINGS.has(formatGreeting(hour))
    ),
    { numRuns: 100 }
  );
});
