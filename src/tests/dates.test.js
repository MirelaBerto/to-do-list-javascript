import { describe, expect, test } from 'vitest';
import {
  addDays, longDate, diffDays, formatDay, isValidDay, nextDayOfMonth, nextWeekday, parseDay, toDay,
} from '../lib/dates.js';

describe('toDay / parseDay', () => {
  test('uses local date parts', () => {
    expect(toDay(new Date(2026, 11, 7, 23, 59))).toBe('2026-12-07');
    expect(toDay(parseDay('2026-03-01'))).toBe('2026-03-01');
  });
});

describe('addDays / diffDays', () => {
  test('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-12-07', '2027-03-31')).toBe(114);
  });
});

describe('nextWeekday', () => {
  test('finds next friday from monday', () => {
    expect(nextWeekday('2026-12-07', 5)).toBe('2026-12-11');
  });
  test('today counts', () => {
    expect(nextWeekday('2026-12-11', 5)).toBe('2026-12-11');
  });
});

describe('nextDayOfMonth', () => {
  test('this month when not passed', () => {
    expect(nextDayOfMonth('2026-12-07', 15)).toBe('2026-12-15');
  });
  test('next month when passed', () => {
    expect(nextDayOfMonth('2026-12-20', 15)).toBe('2027-01-15');
  });
  test('skips months without that day', () => {
    expect(nextDayOfMonth('2026-04-05', 31)).toBe('2026-05-31');
  });
  test('rejects impossible day', () => {
    expect(nextDayOfMonth('2026-04-05', 32)).toBe(null);
  });
});

describe('isValidDay', () => {
  test('rejects 31/02 and accepts leap day', () => {
    expect(isValidDay(2027, 2, 31)).toBe(false);
    expect(isValidDay(2028, 2, 29)).toBe(true);
    expect(isValidDay(2027, 13, 1)).toBe(false);
  });
});

describe('formatDay', () => {
  test('relative and weekday labels', () => {
    expect(formatDay('2026-12-07', '2026-12-07')).toBe('hoje');
    expect(formatDay('2026-12-08', '2026-12-07')).toBe('amanhã');
    expect(formatDay('2026-12-06', '2026-12-07')).toBe('ontem');
    expect(formatDay('2026-12-11', '2026-12-07')).toBe('sex 11/12');
    expect(formatDay('2027-12-05', '2026-12-07')).toBe('dom 05/12/27');
  });
});

describe('longDate', () => {
  test('weekday, day and month in full', () => {
    expect(longDate('2026-12-07')).toBe('Segunda, 7 de dezembro');
    expect(longDate('2027-03-01')).toBe('Segunda, 1 de março');
    expect(longDate('2026-12-12')).toBe('Sábado, 12 de dezembro');
  });
});
