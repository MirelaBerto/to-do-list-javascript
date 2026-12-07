import { describe, expect, test } from 'vitest';
import { dueNotifications } from '../lib/notifications.js';
import { parseInput } from '../lib/parseInput.js';
import { initialState, newItem, reducer } from '../state/reducer.js';
import { validateBackup } from '../state/storage.js';

const today = '2026-12-07';
const p = (text) => parseInput(text, { today, defaultArea: 'pessoal' });

describe('F2 validateBackup sanitizes contents', () => {
  test('drops null and malformed items, repairs fields', () => {
    const s = validateBackup({
      items: [null, { id: 'a', title: { x: 1 } }, { id: 'b', title: 'Ok', date: 20261207, time: 'x', repeat: 'diario', area: 'x' }],
      goals: [{ id: 'g', title: 'Meta', total: 0, current: 5 }, 'lixo'],
      settings: { notified: null },
    });
    expect(s.items).toHaveLength(1);
    expect(s.items[0]).toMatchObject({ id: 'b', title: 'Ok', date: null, time: null, repeat: null, area: 'pessoal', done: false });
    expect(s.goals).toHaveLength(1);
    expect(s.goals[0]).toMatchObject({ total: 1, current: 1 });
    expect(s.settings.notified).toEqual({});
  });
  test('keeps valid dates and times', () => {
    const s = validateBackup({ items: [{ id: 'c', title: 'T', date: '2026-12-31', time: '09:30', repeat: 'mensal', area: 'trabalho', done: true, doneAt: 'z' }], goals: [] });
    expect(s.items[0]).toMatchObject({ date: '2026-12-31', time: '09:30', repeat: 'mensal', area: 'trabalho', done: true });
  });
  test('rejects impossible dates', () => {
    const s = validateBackup({ items: [{ id: 'c', title: 'T', date: '2027-02-31' }], goals: [] });
    expect(s.items[0].date).toBe(null);
  });
});

describe('F3 monthly repeat keeps original day after clamping', () => {
  test('31 jan → 28 feb → 31 mar', () => {
    const item = newItem({ title: 'Aluguel', date: '2027-01-31', repeat: 'mensal' });
    let s = reducer(initialState, { type: 'ADD_ITEM', item });
    s = reducer(s, { type: 'TOGGLE_ITEM', id: item.id, now: 'x', today: '2027-01-01' });
    expect(s.items[0].date).toBe('2027-02-28');
    s = reducer(s, { type: 'TOGGLE_ITEM', id: item.id, now: 'x', today: '2027-01-01' });
    expect(s.items[0].date).toBe('2027-03-31');
  });
});

describe('F5 overdue repeating item jumps to today or later', () => {
  test('weekly item 3 weeks late', () => {
    const item = newItem({ title: 'Igreja', date: '2026-11-15', repeat: 'semanal' });
    let s = reducer(initialState, { type: 'ADD_ITEM', item });
    s = reducer(s, { type: 'TOGGLE_ITEM', id: item.id, now: 'x', today });
    expect(s.items[0].date).toBe('2026-12-13');
  });
});

describe('F4 parser false positives', () => {
  test('short bare Nh is a duration, not a time', () => {
    expect(p('estudar 2h')).toMatchObject({ title: 'Estudar 2h', time: null, date: null });
    expect(p('dormir às 2h')).toMatchObject({ title: 'Dormir', time: '02:00' });
    expect(p('jantar 19h')).toMatchObject({ time: '19:00' });
  });
  test('fractions and grades are not dates', () => {
    expect(p('comprar 1/2 kg de queijo')).toMatchObject({ title: 'Comprar 1/2 kg de queijo', date: null });
    expect(p('tirar nota 8/10')).toMatchObject({ title: 'Tirar nota 8/10', date: null });
  });
  test('ordinal "segunda via" is not a weekday', () => {
    expect(p('segunda via do boleto')).toMatchObject({ title: 'Segunda via do boleto', date: null });
  });
});

describe('F6 no notification burst for long-past times', () => {
  test('item more than 15 min late is not notified', () => {
    const item = { id: 'a', title: 'x', date: today, time: '09:00', done: false };
    expect(dueNotifications([item], { today, now: '09:15', notified: {} })).toHaveLength(1);
    expect(dueNotifications([item], { today, now: '09:16', notified: {} })).toHaveLength(0);
  });
});
