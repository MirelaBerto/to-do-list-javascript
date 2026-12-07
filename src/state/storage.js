import { isValidDay } from '../lib/dates.js';
import { migrateLegacy } from './migrate.js';
import { initialState } from './reducer.js';

export const STORAGE_KEY = 'planner-mb-v1';

const AREAS = ['trabalho', 'pessoal'];
const REPEATS = ['semanal', 'mensal', 'anual'];
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const str = (x) => typeof x === 'string' && x.trim() !== '';

function cleanDay(x) {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return null;
  const [y, m, d] = x.split('-').map(Number);
  return isValidDay(y, m, d) ? x : null;
}

function cleanTime(x) {
  if (typeof x !== 'string') return null;
  const m = /^(\d{2}):(\d{2})$/.exec(x);
  return m && Number(m[1]) <= 23 && Number(m[2]) <= 59 ? x : null;
}

function cleanItem(x) {
  if (!isObj(x) || !str(x.id) || !str(x.title)) return null;
  const date = cleanDay(x.date);
  const done = x.done === true;
  return {
    id: x.id,
    title: x.title,
    area: AREAS.includes(x.area) ? x.area : 'pessoal',
    date,
    time: cleanTime(x.time),
    repeat: date && REPEATS.includes(x.repeat) ? x.repeat : null,
    repeatDay: Number.isInteger(x.repeatDay) && x.repeatDay >= 1 && x.repeatDay <= 31 ? x.repeatDay : null,
    done,
    doneAt: done && typeof x.doneAt === 'string' ? x.doneAt : null,
    createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date(0).toISOString(),
  };
}

function cleanGoal(x) {
  if (!isObj(x) || !str(x.id) || !str(x.title)) return null;
  const total = Number.isInteger(x.total) && x.total >= 1 ? x.total : 1;
  const current = Number.isInteger(x.current) ? Math.min(total, Math.max(0, x.current)) : 0;
  return {
    id: x.id,
    title: x.title,
    area: AREAS.includes(x.area) ? x.area : 'pessoal',
    current,
    total,
    unit: str(x.unit) ? x.unit : null,
    deadline: cleanDay(x.deadline),
    createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date(0).toISOString(),
  };
}

// Valida e conserta dados vindos do localStorage ou de um arquivo de backup.
// Itens irreparáveis são descartados; retorna null se o formato geral estiver errado.
export function validateBackup(obj) {
  if (!isObj(obj) || !Array.isArray(obj.items) || !Array.isArray(obj.goals)) return null;
  const s = isObj(obj.settings) ? obj.settings : {};
  return {
    items: obj.items.map(cleanItem).filter(Boolean),
    goals: obj.goals.map(cleanGoal).filter(Boolean),
    settings: {
      notifications: s.notifications === true,
      lastArea: AREAS.includes(s.lastArea) ? s.lastArea : 'pessoal',
      notified: isObj(s.notified) ? s.notified : {},
      lastSummary: typeof s.lastSummary === 'string' ? s.lastSummary : null,
      name: typeof s.name === 'string' ? s.name.trim().slice(0, 40) : '',
    },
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
