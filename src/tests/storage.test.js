import { describe, expect, test } from 'vitest';
import { initialState } from '../state/reducer.js';
import { loadState, saveState, STORAGE_KEY, validateBackup } from '../state/storage.js';
import { memoryStorage } from './memoryStorage.js';

describe('loadState', () => {
  test('corrupt JSON returns initial state', () => {
    expect(loadState(memoryStorage({ [STORAGE_KEY]: '{oops' }))).toEqual(initialState);
  });

  test('migrates legacy list when no new data', () => {
    const storage = memoryStorage({ 'to-do-list-mb': '[{"name":"estudar"}]' });
    const state = loadState(storage);
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ title: 'estudar', area: 'pessoal', date: null });
    expect(storage.getItem('to-do-list-mb')).not.toBe(null);
  });

  test('corrupt legacy data is ignored', () => {
    expect(loadState(memoryStorage({ 'to-do-list-mb': 'nope' }))).toEqual(initialState);
  });

  test('round trip', () => {
    const storage = memoryStorage();
    const state = { ...initialState, items: [{ id: '1', title: 'a' }] };
    saveState(state, storage);
    expect(loadState(storage).items).toEqual([expect.objectContaining({ id: '1', title: 'a', area: 'pessoal', date: null })]);
  });
});

describe('validateBackup', () => {
  test('rejects wrong shape', () => {
    expect(validateBackup({ foo: 1 })).toBe(null);
    expect(validateBackup(null)).toBe(null);
    expect(validateBackup({ items: 'x', goals: [] })).toBe(null);
  });
  test('fills default settings', () => {
    expect(validateBackup({ items: [], goals: [] })).toEqual(initialState);
  });
});
