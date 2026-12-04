'use strict';

const { timerModule } = require('../js/app.js');

const { formatTime } = timerModule;

// Unit tests for timerModule.formatTime — specific values.
// Requirements: 2.1, 2.3

describe('timerModule.formatTime — specific values', () => {
  test('1500 seconds → "25:00" (initial timer value)', () => {
    expect(formatTime(1500)).toBe('25:00');
  });

  test('0 seconds → "00:00" (timer end)', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  test('90 seconds → "01:30"', () => {
    expect(formatTime(90)).toBe('01:30');
  });

  test('61 seconds → "01:01"', () => {
    expect(formatTime(61)).toBe('01:01');
  });
});
