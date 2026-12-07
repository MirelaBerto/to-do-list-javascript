import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import ItemRow from '../components/ItemRow.jsx';

afterEach(cleanup);

const today = '2026-12-07';
const base = { id: '1', title: 'Culto', area: 'pessoal', date: today, time: '19:00', repeat: null, done: false, doneAt: null, createdAt: 'x' };
const noop = () => {};
const renderRow = (item) => render(<ul><ItemRow item={item} today={today} onToggle={noop} onOpen={noop} /></ul>);

test('overdue item shows ! and a dark pill', () => {
  const { container } = renderRow({ ...base, date: '2026-12-06', time: null, area: 'trabalho' });
  expect(screen.getByRole('button', { name: 'Concluir Culto' }).textContent).toBe('!');
  expect(container.querySelector('.pill-dark').textContent).toBe('ontem');
});

test('done item toggle has done class', () => {
  renderRow({ ...base, done: true, doneAt: 'x' });
  expect(screen.getByRole('button', { name: 'Reabrir Culto' }).className).toContain('done');
});

test('sub line shows area and repetition', () => {
  const { container } = renderRow({ ...base, repeat: 'semanal' });
  expect(container.querySelector('.item-sub').textContent).toBe('Pessoal · toda semana');
});
