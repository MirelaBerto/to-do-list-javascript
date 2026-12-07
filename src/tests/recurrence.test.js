import { expect, test } from 'vitest';
import { nextOccurrence } from '../lib/recurrence.js';

test('weekly adds 7 days', () => {
  expect(nextOccurrence('2026-12-06', 'semanal')).toBe('2026-12-13');
});
test('monthly clamps to month end', () => {
  expect(nextOccurrence('2027-01-31', 'mensal')).toBe('2027-02-28');
  expect(nextOccurrence('2026-12-31', 'mensal')).toBe('2027-01-31');
});
test('yearly clamps leap day', () => {
  expect(nextOccurrence('2028-02-29', 'anual')).toBe('2029-02-28');
  expect(nextOccurrence('2026-12-15', 'anual')).toBe('2027-12-15');
});
