import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import App from '../App.jsx';
import { StoreProvider } from '../state/store.jsx';
import { memoryStorage } from './memoryStorage.js';

afterEach(cleanup);

test('floating nav holds the tabs and the settings button', () => {
  render(<StoreProvider storage={memoryStorage()}><App /></StoreProvider>);
  const nav = screen.getByRole('navigation');
  expect(within(nav).getByRole('tab', { name: /metas/i })).toBeTruthy();
  expect(within(nav).getByRole('button', { name: /configurações/i })).toBeTruthy();
});
