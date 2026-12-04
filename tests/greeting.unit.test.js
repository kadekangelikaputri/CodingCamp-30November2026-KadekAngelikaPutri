'use strict';

const { greetingModule } = require('../js/app.js');

const { formatGreeting } = greetingModule;

// Unit tests for greetingModule.formatGreeting — boundary values.
// Requirements: 1.4, 1.5, 1.6, 1.7

describe('greetingModule.formatGreeting — boundary values', () => {
  // Good Morning: 05:00–11:59
  test('hour 5  → "Good Morning" (lower bound)', () => {
    expect(formatGreeting(5)).toBe('Good Morning');
  });
  test('hour 11 → "Good Morning" (upper bound)', () => {
    expect(formatGreeting(11)).toBe('Good Morning');
  });

  // Good Afternoon: 12:00–17:59
  test('hour 12 → "Good Afternoon" (lower bound)', () => {
    expect(formatGreeting(12)).toBe('Good Afternoon');
  });
  test('hour 17 → "Good Afternoon" (upper bound)', () => {
    expect(formatGreeting(17)).toBe('Good Afternoon');
  });

  // Good Evening: 18:00–20:59
  test('hour 18 → "Good Evening" (lower bound)', () => {
    expect(formatGreeting(18)).toBe('Good Evening');
  });
  test('hour 20 → "Good Evening" (upper bound)', () => {
    expect(formatGreeting(20)).toBe('Good Evening');
  });

  // Good Night: 21:00–04:59
  test('hour 21 → "Good Night" (lower bound)', () => {
    expect(formatGreeting(21)).toBe('Good Night');
  });
  test('hour 0  → "Good Night" (midnight)', () => {
    expect(formatGreeting(0)).toBe('Good Night');
  });
  test('hour 4  → "Good Night" (upper bound before morning)', () => {
    expect(formatGreeting(4)).toBe('Good Night');
  });
});
