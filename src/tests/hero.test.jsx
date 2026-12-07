import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import App from '../App.jsx';
import { initials } from '../lib/text.js';
import { StoreProvider } from '../state/store.jsx';
import { STORAGE_KEY, validateBackup } from '../state/storage.js';
import { memoryStorage } from './memoryStorage.js';

afterEach(cleanup);

const base = { items: [], goals: [], settings: {} };
function setup(state = base) {
  render(<StoreProvider storage={memoryStorage({ [STORAGE_KEY]: JSON.stringify(state) })}><App /></StoreProvider>);
}

describe('initials', () => {
  test('first and last word', () => {
    expect(initials('Mirela Berto')).toBe('MB');
    expect(initials('ana')).toBe('A');
    expect(initials('  ')).toBe('MB');
    expect(initials('Maria da Silva Souza')).toBe('MS');
  });
});

describe('greeting', () => {
  test('shows the saved name', () => {
    setup({ ...base, settings: { name: 'Mirela' } });
    expect(screen.getByTestId('greeting-name').textContent).toBe('Mirela');
  });
  test('no name element when empty', () => {
    setup();
    expect(screen.queryByTestId('greeting-name')).toBe(null);
  });
  test('settings field updates the greeting', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: /configurações/i }));
    fireEvent.change(screen.getByLabelText('Como quer ser chamada?'), { target: { value: 'Ana' } });
    expect(screen.getByTestId('greeting-name').textContent).toBe('Ana');
  });
});

describe('hero', () => {
  test('empty day', () => {
    setup();
    const hero = screen.getByTestId('hero');
    expect(hero.textContent).toContain('0');
    expect(hero.textContent).toContain('nada para hoje');
    expect(hero.textContent).not.toContain('atrasad');
  });
  test('one overdue item', () => {
    const item = { id: '1', title: 'Velho', date: '2020-01-01', createdAt: 'x' };
    setup({ ...base, items: [item] });
    expect(screen.getByTestId('hero').textContent).toContain('1 atrasada');
  });
});

describe('name in storage', () => {
  test('kept when string, dropped otherwise', () => {
    expect(validateBackup({ items: [], goals: [], settings: { name: 'Ana' } }).settings.name).toBe('Ana');
    expect(validateBackup({ items: [], goals: [], settings: { name: 5 } }).settings.name).toBe('');
  });
});
