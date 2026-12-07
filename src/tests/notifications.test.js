import { describe, expect, test } from 'vitest';
import { dueNotifications, notifyKey, shouldSendSummary } from '../lib/notifications.js';

const today = '2026-12-07';
const item = (fields) => ({ id: 'a', title: 'Culto', date: today, time: '19:00', done: false, ...fields });

describe('dueNotifications', () => {
  test('due at its time, not a minute before', () => {
    expect(dueNotifications([item()], { today, now: '19:00', notified: {} })).toHaveLength(1);
    expect(dueNotifications([item()], { today, now: '18:59', notified: {} })).toHaveLength(0);
  });
  test('already notified is skipped', () => {
    const notified = { [notifyKey(item())]: true };
    expect(dueNotifications([item()], { today, now: '20:00', notified })).toHaveLength(0);
  });
  test('done, other day or no time is skipped', () => {
    const list = [item({ done: true }), item({ id: 'b', date: '2026-12-08' }), item({ id: 'c', time: null })];
    expect(dueNotifications(list, { today, now: '23:59', notified: {} })).toHaveLength(0);
  });
  test('repeating item notifies again on its next date', () => {
    expect(notifyKey(item())).toBe('a@2026-12-07');
  });
});

describe('shouldSendSummary', () => {
  test('once per day', () => {
    expect(shouldSendSummary(null, today)).toBe(true);
    expect(shouldSendSummary(today, today)).toBe(false);
    expect(shouldSendSummary('2026-12-06', today)).toBe(true);
  });
});
