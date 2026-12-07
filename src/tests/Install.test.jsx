import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../App.jsx';
import { StoreProvider } from '../state/store.jsx';
import { memoryStorage } from './memoryStorage.js';

afterEach(cleanup);

function openSettings() {
  render(<StoreProvider storage={memoryStorage()}><App /></StoreProvider>);
  fireEvent.click(screen.getByRole('button', { name: /configurações/i }));
}

test('without install prompt shows manual instructions', () => {
  openSettings();
  expect(screen.getByText(/Adicionar à Tela de Início/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Instalar app' })).toBe(null);
});

test('install button triggers the browser prompt', async () => {
  openSettings();
  const prompt = vi.fn().mockResolvedValue(undefined);
  const event = new Event('beforeinstallprompt');
  event.prompt = prompt;
  event.userChoice = Promise.resolve({ outcome: 'accepted' });
  act(() => { window.dispatchEvent(event); });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Instalar app' })); });
  expect(prompt).toHaveBeenCalled();
});
