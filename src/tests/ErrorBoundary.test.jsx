import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function Boom() { throw new Error('boom'); }

test('shows a recovery screen instead of a blank page', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<ErrorBoundary><Boom /></ErrorBoundary>);
  expect(screen.getByText(/algo deu errado/i)).toBeTruthy();
  expect(screen.getByRole('button', { name: /baixar meus dados/i })).toBeTruthy();
  expect(screen.getByRole('button', { name: /recomeçar/i })).toBeTruthy();
});
