import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import App from '../App.jsx';
import { StoreProvider } from '../state/store.jsx';
import { memoryStorage } from './memoryStorage.js';

afterEach(cleanup);

function setup() {
  render(
    <StoreProvider storage={memoryStorage()}>
      <App />
    </StoreProvider>
  );
  return screen.getByRole('textbox', { name: /anote/i });
}

test('preview shows interpreted area while typing', () => {
  const input = setup();
  fireEvent.change(input, { target: { value: 'entregar relatório até sexta #trabalho' } });
  expect(screen.getByTestId('preview').textContent).toContain('Trabalho');
});

test('Enter adds the item to the list', () => {
  const input = setup();
  fireEvent.change(input, { target: { value: 'entregar relatório até sexta #trabalho' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(screen.getByText('Entregar relatório')).toBeTruthy();
  expect(input.value).toBe('');
});

test('only a tag adds nothing', () => {
  const input = setup();
  fireEvent.change(input, { target: { value: '#trabalho' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(screen.queryAllByTestId('item-row')).toHaveLength(0);
  expect(input.value).toBe('#trabalho');
});

test('meta: creates a goal shown on home', () => {
  const input = setup();
  fireEvent.change(input, { target: { value: 'meta: curso de React 40 aulas' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(screen.getByText('Curso de React')).toBeTruthy();
  expect(screen.getByText(/0\/40 aulas/)).toBeTruthy();
});

test('a #tag does not change the default area for the next item', () => {
  const input = setup();
  fireEvent.change(input, { target: { value: 'reunião #trabalho' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.change(input, { target: { value: 'bolo' } });
  expect(screen.getByTestId('preview').textContent).toContain('Pessoal');
});
