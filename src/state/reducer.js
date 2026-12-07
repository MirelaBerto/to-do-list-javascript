import { nextOccurrence } from '../lib/recurrence.js';

export const initialState = {
  items: [],
  goals: [],
  settings: { notifications: false, lastArea: 'pessoal', notified: {}, lastSummary: null, name: '' },
};

function makeId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function newItem(fields) {
  return {
    id: makeId(),
    title: '',
    area: 'pessoal',
    date: null,
    time: null,
    repeat: null,
    done: false,
    doneAt: null,
    createdAt: new Date().toISOString(),
    ...fields,
  };
}

export function newGoal(fields) {
  return {
    id: makeId(),
    title: '',
    area: 'pessoal',
    current: 0,
    total: 1,
    unit: null,
    deadline: null,
    createdAt: new Date().toISOString(),
    ...fields,
  };
}

const mapById = (list, id, fn) => list.map((x) => (x.id === id ? fn(x) : x));

export function reducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.item] };
    case 'UPDATE_ITEM':
      return { ...state, items: mapById(state.items, action.id, (it) => ({ ...it, ...action.changes })) };
    case 'TOGGLE_ITEM':
      return {
        ...state,
        items: mapById(state.items, action.id, (it) => {
          if (!it.done && it.repeat && it.date) {
            const anchor = it.repeatDay ?? Number(it.date.slice(8));
            let date = nextOccurrence(it.date, it.repeat, anchor);
            // Se estava atrasado várias vezes, pula direto para hoje ou depois.
            for (let i = 0; action.today && date < action.today && i < 1000; i++) {
              date = nextOccurrence(date, it.repeat, anchor);
            }
            return { ...it, date, repeatDay: anchor };
          }
          return it.done ? { ...it, done: false, doneAt: null } : { ...it, done: true, doneAt: action.now };
        }),
      };
    case 'RESTORE_ITEM':
      return { ...state, items: mapById(state.items, action.item.id, () => action.item) };
    case 'DELETE_ITEM':
      return { ...state, items: state.items.filter((it) => it.id !== action.id) };
    case 'ADD_GOAL':
      return { ...state, goals: [...state.goals, action.goal] };
    case 'UPDATE_GOAL':
      return { ...state, goals: mapById(state.goals, action.id, (g) => ({ ...g, ...action.changes })) };
    case 'STEP_GOAL':
      return {
        ...state,
        goals: mapById(state.goals, action.id, (g) => ({
          ...g,
          current: Math.min(g.total, Math.max(0, g.current + action.delta)),
        })),
      };
    case 'DELETE_GOAL':
      return { ...state, goals: state.goals.filter((g) => g.id !== action.id) };
    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.changes } };
    case 'REPLACE_ALL':
      return action.state;
    default:
      return state;
  }
}
