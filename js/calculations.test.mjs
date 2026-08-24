import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateWeek, sanitizeHours } from './calculations.js';

test('sanitizes blank, invalid, negative, and oversized hours', () => {
  assert.equal(sanitizeHours(''), 0);
  assert.equal(sanitizeHours('nope'), 0);
  assert.equal(sanitizeHours(-2), 0);
  assert.equal(sanitizeHours(30), 24);
});

test('calculates deficits, surplus, total, and progress', () => {
  const result = calculateWeek([7.5, 8, 8.5, 0, 8, 8, 8], 8);
  assert.deepEqual(result.deltas, [-0.5, 0, 0.5, -8, 0, 0, 0]);
  assert.equal(result.total, -8);
  assert.equal(result.actual, 48);
  assert.equal(result.target, 56);
  assert.equal(result.progress, 85.71428571428571);
});

test('does not divide by zero when the goal is zero', () => {
  const result = calculateWeek([8, 8, 8, 8, 8, 8, 8], 0);
  assert.equal(result.total, 56);
  assert.equal(result.progress, 100);
});
