import { createContext, useContext, useEffect, useReducer } from 'react';
import { reducer } from './reducer.js';
import { loadState, saveState } from './storage.js';

const StoreContext = createContext(null);

export function StoreProvider({ children, storage = globalThis.localStorage }) {
  const [state, dispatch] = useReducer(reducer, storage, loadState);

  useEffect(() => {
    saveState(state, storage);
  }, [state, storage]);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore precisa estar dentro de <StoreProvider>');
  return ctx;
}
