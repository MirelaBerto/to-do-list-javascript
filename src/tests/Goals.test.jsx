import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import App from '../App.jsx';
import { StoreProvider } from '../state/store.jsx';
import { memoryStorage } from './memoryStorage.js';

afterEach(cleanup);

function setup() {
  render(<StoreProvider storage={memoryStorage()}><App /></StoreProvider>);
}

test('create goal via form and complete it', () => {
  setup();
  fireEvent.click(screen.getByRole('tab', { name: /metas/i }));
  fireEvent.click(screen.getByRole('button', { name: /nova meta/i }));
  fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Ler livros' } });
  fireEvent.change(screen.getByLabelText('Total'), { target: { value: '2' } });
  fireEvent.change(screen.getByLabelText('Unidade'), { target: { value: 'livros' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

  const andamento = screen.getByRole('region', { name: /em andamento/i });
  expect(within(andamento).getByText('Ler livros')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Avançar Ler livros' }));
  fireEvent.click(screen.getByRole('button', { name: 'Avançar Ler livros' }));

  const conquistadas = screen.getByRole('region', { name: /conquistadas/i });
  expect(within(conquistadas).getByText('Ler livros')).toBeTruthy();
  expect(screen.queryByRole('region', { name: /em andamento/i })).toBe(null);
});

test('goal with empty title is not saved', () => {
  setup();
  fireEvent.click(screen.getByRole('tab', { name: /metas/i }));
  fireEvent.click(screen.getByRole('button', { name: /nova meta/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
  expect(screen.queryAllByTestId('goal-card')).toHaveLength(0);
});
