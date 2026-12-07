import { describe, expect, test } from 'vitest';
import { initialState, newGoal, newItem, reducer } from '../state/reducer.js';

const withItem = (fields) => {
  const item = newItem({ title: 'x', ...fields });
  return { state: reducer(initialState, { type: 'ADD_ITEM', item }), item };
};

describe('items', () => {
  test('newItem fills defaults', () => {
    const it = newItem({ title: 'Igreja' });
    expect(it).toMatchObject({ title: 'Igreja', area: 'pessoal', date: null, time: null, repeat: null, done: false, doneAt: null });
    expect(it.id).toBeTruthy();
    expect(it.createdAt).toBeTruthy();
  });

  test('toggling a weekly item advances date and stays undone', () => {
    const { state, item } = withItem({ date: '2026-12-06', repeat: 'semanal' });
    const next = reducer(state, { type: 'TOGGLE_ITEM', id: item.id, now: '2026-12-07T10:00:00.000Z' });
    expect(next.items[0]).toMatchObject({ date: '2026-12-13', done: false });
  });

  test('toggling a normal item sets doneAt, toggling again clears it', () => {
    const { state, item } = withItem({ date: '2026-12-06' });
    const done = reducer(state, { type: 'TOGGLE_ITEM', id: item.id, now: '2026-12-07T10:00:00.000Z' });
    expect(done.items[0]).toMatchObject({ done: true, doneAt: '2026-12-07T10:00:00.000Z' });
    const undone = reducer(done, { type: 'TOGGLE_ITEM', id: item.id, now: 'x' });
    expect(undone.items[0]).toMatchObject({ done: false, doneAt: null });
  });

  test('RESTORE_ITEM replaces with snapshot', () => {
    const { state, item } = withItem({ date: '2026-12-06', repeat: 'semanal' });
    const moved = reducer(state, { type: 'TOGGLE_ITEM', id: item.id, now: 'x' });
    expect(reducer(moved, { type: 'RESTORE_ITEM', item }).items[0].date).toBe('2026-12-06');
  });

  test('update and delete', () => {
    const { state, item } = withItem({});
    const upd = reducer(state, { type: 'UPDATE_ITEM', id: item.id, changes: { title: 'y' } });
    expect(upd.items[0].title).toBe('y');
    expect(reducer(upd, { type: 'DELETE_ITEM', id: item.id }).items).toEqual([]);
  });
});

describe('goals', () => {
  test('STEP_GOAL clamps to 0..total', () => {
    const goal = newGoal({ title: 'Curso', total: 2 });
    let s = reducer(initialState, { type: 'ADD_GOAL', goal });
    s = reducer(s, { type: 'STEP_GOAL', id: goal.id, delta: 5 });
    expect(s.goals[0].current).toBe(2);
    s = reducer(s, { type: 'STEP_GOAL', id: goal.id, delta: -9 });
    expect(s.goals[0].current).toBe(0);
  });
});

test('SET_SETTINGS merges', () => {
  const s = reducer(initialState, { type: 'SET_SETTINGS', changes: { lastArea: 'trabalho' } });
  expect(s.settings).toMatchObject({ lastArea: 'trabalho', notifications: false });
});
