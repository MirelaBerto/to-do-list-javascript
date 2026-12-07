import { migrateLegacy } from './migrate.js';
import { initialState } from './reducer.js';

export const STORAGE_KEY = 'planner-mb-v1';

export function validateBackup(obj) {
  if (!obj || typeof obj !== 'object') return null;
  if (!Array.isArray(obj.items) || !Array.isArray(obj.goals)) return null;
  return {
    items: obj.items,
    goals: obj.goals,
    settings: { ...initialState.settings, ...(obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) },
  };
}

export function loadState(storage = globalThis.localStorage) {
  let raw = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return initialState;
  }
  if (raw === null) {
    const legacy = migrateLegacy(storage);
    return legacy.length ? { ...initialState, items: legacy } : initialState;
  }
  try {
    return validateBackup(JSON.parse(raw)) ?? initialState;
  } catch {
    return initialState;
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Armazenamento cheio ou bloqueado: o app continua funcionando em memória.
  }
}
