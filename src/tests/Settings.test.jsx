import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../App.jsx';
import { StoreProvider } from '../state/store.jsx';
import { STORAGE_KEY } from '../state/storage.js';
import { memoryStorage } from './memoryStorage.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const saved = { items: [{ id: '1', title: 'Antigo', area: 'pessoal', date: null, time: null, repeat: null, done: false, doneAt: null, createdAt: 'x' }], goals: [] };

function setup() {
  render(<StoreProvider storage={memoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) })}><App /></StoreProvider>);
  fireEvent.click(screen.getByRole('button', { name: /configurações/i }));
}

const file = (content, name = 'b.json') => new File([content], name, { type: 'application/json' });

test('invalid backup shows message and keeps data', async () => {
  setup();
  fireEvent.change(screen.getByLabelText(/importar backup/i), { target: { files: [file('não é json', 'x.txt')] } });
  await waitFor(() => expect(screen.getByText('Arquivo inválido')).toBeTruthy());
  fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
  expect(screen.getByText('Antigo')).toBeTruthy();
});

test('valid backup replaces data after confirm', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  setup();
  const backup = { items: [{ ...saved.items[0], id: '2', title: 'Do backup' }], goals: [] };
  fireEvent.change(screen.getByLabelText(/importar backup/i), { target: { files: [file(JSON.stringify(backup))] } });
  await waitFor(() => expect(screen.getByText('Do backup')).toBeTruthy());
  expect(screen.queryByText('Antigo')).toBe(null);
});
