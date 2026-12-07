import { describe, expect, test } from 'vitest';
import { goalPace, greeting, groupItems } from '../lib/groups.js';

const today = '2026-12-07';
const item = (id, fields) => ({
  id, title: id, area: 'pessoal', date: null, time: null, repeat: null,
  done: false, doneAt: null, createdAt: '2026-12-01T10:00:00.000Z', ...fields,
});
const ids = (list) => list.map((i) => i.id);

describe('groupItems', () => {
  const items = [
    item('late', { date: '2026-12-06' }),
    item('today', { date: '2026-12-07' }),
    item('soon', { date: '2026-12-14' }),
    item('later', { date: '2026-12-15' }),
    item('nodate'),
    item('doneRecent', { date: '2026-12-05', done: true, doneAt: '2026-12-06T12:00:00.000Z' }),
    item('doneOld', { done: true, doneAt: '2026-11-27T12:00:00.000Z' }),
  ];

  test('each undone item lands in its bucket', () => {
    const g = groupItems(items, { today, area: 'tudo' });
    expect(ids(g.atrasado)).toEqual(['late']);
    expect(ids(g.hoje)).toEqual(['today']);
    expect(ids(g.proximos)).toEqual(['soon']);
    expect(ids(g.futuro)).toEqual(['later']);
    expect(ids(g.semData)).toEqual(['nodate']);
  });

  test('concluidos holds only last 7 days', () => {
    const g = groupItems(items, { today, area: 'tudo' });
    expect(ids(g.concluidos)).toEqual(['doneRecent']);
  });

  test('area filter excludes the other area', () => {
    const list = [item('w', { area: 'trabalho', date: today }), item('p', { date: today })];
    expect(ids(groupItems(list, { today, area: 'trabalho' }).hoje)).toEqual(['w']);
  });

  test('sorted by time with no-time last, then createdAt', () => {
    const list = [
      item('noTime', { date: today }),
      item('late', { date: today, time: '18:00' }),
      item('early', { date: today, time: '14:00' }),
      item('noTimeNewer', { date: today, createdAt: '2026-12-02T10:00:00.000Z' }),
    ];
    expect(ids(groupItems(list, { today, area: 'tudo' }).hoje)).toEqual(['early', 'late', 'noTime', 'noTimeNewer']);
  });

  test('today parameter moves items across midnight', () => {
    const list = [item('x', { date: '2026-12-08' })];
    expect(ids(groupItems(list, { today: '2026-12-08', area: 'tudo' }).hoje)).toEqual(['x']);
  });
});

describe('greeting', () => {
  test('by hour', () => {
    expect(greeting(new Date(2026, 11, 7, 8))).toBe('Bom dia');
    expect(greeting(new Date(2026, 11, 7, 13))).toBe('Boa tarde');
    expect(greeting(new Date(2026, 11, 7, 22))).toBe('Boa noite');
    expect(greeting(new Date(2026, 11, 7, 3))).toBe('Boa noite');
  });
});

describe('goalPace', () => {
  const goal = { current: 12, total: 40, unit: 'aulas', deadline: '2027-03-31' };
  test('weekly pace', () => {
    expect(goalPace(goal, today)).toBe('faltam 28 aulas em 17 semanas ≈ 2/semana');
  });
  test('null without deadline or when done', () => {
    expect(goalPace({ ...goal, deadline: null }, today)).toBe(null);
    expect(goalPace({ ...goal, current: 40 }, today)).toBe(null);
  });
  test('past deadline', () => {
    expect(goalPace({ ...goal, deadline: '2026-12-01' }, today)).toBe('Prazo encerrado');
  });
  test('without unit', () => {
    expect(goalPace({ current: 0, total: 3, unit: null, deadline: '2026-12-10' }, today)).toBe('faltam 3 em 1 semana ≈ 3/semana');
  });
});
