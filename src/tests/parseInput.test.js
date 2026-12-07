import { describe, expect, test } from 'vitest';
import { parseInput } from '../lib/parseInput.js';

const today = '2026-12-07'; // segunda-feira
const p = (text, defaultArea = 'pessoal') => parseInput(text, { today, defaultArea });

describe('items', () => {
  test('deadline weekday with area tag', () => {
    expect(p('entregar relatório até sexta #trabalho')).toEqual({
      kind: 'item', title: 'Entregar relatório', area: 'trabalho',
      date: '2026-12-11', time: null, repeat: null,
    });
  });
  test('dia N with time', () => {
    expect(p('aniversário da Ana dia 15 às 20h')).toMatchObject({
      title: 'Aniversário da Ana', date: '2026-12-15', time: '20:00', area: 'pessoal',
    });
  });
  test('weekly recurrence on a weekday', () => {
    expect(p('igreja todo domingo às 18h')).toMatchObject({
      title: 'Igreja', date: '2026-12-13', time: '18:00', repeat: 'semanal',
    });
  });
  test('amanhã with HH:MM and short tag', () => {
    expect(p('reunião amanhã 14:30 #t')).toMatchObject({
      title: 'Reunião', date: '2026-12-08', time: '14:30', area: 'trabalho',
    });
  });
  test('dd/mm without year goes to next occurrence', () => {
    expect(p('pagar conta 10/01')).toMatchObject({ title: 'Pagar conta', date: '2027-01-10' });
  });
  test('dd/mm/yyyy explicit', () => {
    expect(p('prova 05/02/2027')).toMatchObject({ title: 'Prova', date: '2027-02-05' });
  });
  test('impossible date stays in title', () => {
    expect(p('festa 31/02')).toMatchObject({ title: 'Festa 31/02', date: null });
  });
  test('time only implies today', () => {
    expect(p('ligar pra mãe às 9h')).toMatchObject({ title: 'Ligar pra mãe', date: '2026-12-07', time: '09:00' });
  });
  test('19h30 format', () => {
    expect(p('jantar 19h30')).toMatchObject({ title: 'Jantar', time: '19:30', date: '2026-12-07' });
  });
  test('no date stays undated with default area', () => {
    expect(p('comprar presente', 'trabalho')).toMatchObject({
      title: 'Comprar presente', date: null, time: null, area: 'trabalho', repeat: null,
    });
  });
  test('only tag or only date leaves empty title', () => {
    expect(p('#trabalho').title).toBe('');
    expect(p('amanhã').title).toBe('');
  });
  test('weekday with -feira at start', () => {
    expect(p('Segunda-feira reunião')).toMatchObject({ title: 'Reunião', date: '2026-12-07' });
  });
  test('depois de amanhã', () => {
    expect(p('dentista depois de amanhã')).toMatchObject({ title: 'Dentista', date: '2026-12-09' });
  });
  test('accent-insensitive', () => {
    expect(p('feira sabado #pessoal')).toMatchObject({ title: 'Feira', date: '2026-12-12' });
  });
  test('todo mês and todo ano', () => {
    expect(p('pagar aluguel todo mês dia 10')).toMatchObject({ title: 'Pagar aluguel', repeat: 'mensal', date: '2026-12-10' });
    expect(p('aniversário do Léo todo ano 20/03')).toMatchObject({ title: 'Aniversário do Léo', repeat: 'anual', date: '2027-03-20' });
  });
  test('toda semana defaults to today', () => {
    expect(p('faxina toda semana')).toMatchObject({ title: 'Faxina', repeat: 'semanal', date: '2026-12-07' });
  });
  test('weekday inside a word is not matched', () => {
    expect(p('ler sextante')).toMatchObject({ title: 'Ler sextante', date: null });
  });
});

describe('goals', () => {
  test('meta with total, unit and deadline', () => {
    expect(p('meta: terminar curso de React 40 aulas até 31/03')).toEqual({
      kind: 'goal', title: 'Terminar curso de React', area: 'pessoal',
      total: 40, unit: 'aulas', deadline: '2027-03-31',
    });
  });
  test('meta without numbers', () => {
    expect(p('meta: ler mais #t')).toEqual({
      kind: 'goal', title: 'Ler mais', area: 'trabalho', total: 1, unit: null, deadline: null,
    });
  });
});

test('emoji in text survives and offsets stay aligned', () => {
  expect(p('🎂 bolo da vó amanhã às 15h')).toMatchObject({ title: '🎂 bolo da vó', date: '2026-12-08', time: '15:00' });
});

describe('ignore option (chip removed in preview)', () => {
  test('ignored date keeps the word in the title', () => {
    expect(parseInput('segunda reunião', { today, defaultArea: 'pessoal', ignore: ['date'] }))
      .toMatchObject({ title: 'Segunda reunião', date: null });
  });
  test('ignored time keeps text and does not imply today', () => {
    expect(parseInput('ler capítulo 3h', { today, defaultArea: 'pessoal', ignore: ['time'] }))
      .toMatchObject({ title: 'Ler capítulo 3h', time: null, date: null });
  });
  test('ignored repeat drops recurrence', () => {
    expect(parseInput('faxina toda semana', { today, defaultArea: 'pessoal', ignore: ['repeat'] }))
      .toMatchObject({ title: 'Faxina toda semana', repeat: null, date: null });
  });
});

test('goal keeps the unit in the title when the title would be a single word', () => {
  expect(p('meta: ler 12 livros')).toMatchObject({ title: 'Ler livros', total: 12, unit: 'livros' });
});
