import { addDays, daysInMonth, makeDay } from './dates.js';

function addMonths(day, months) {
  let [y, m, d] = day.split('-').map(Number);
  m += months;
  y += Math.floor((m - 1) / 12);
  m = ((m - 1) % 12) + 1;
  return makeDay(y, m, Math.min(d, daysInMonth(y, m)));
}

export function nextOccurrence(day, repeat) {
  if (repeat === 'semanal') return addDays(day, 7);
  if (repeat === 'mensal') return addMonths(day, 1);
  if (repeat === 'anual') return addMonths(day, 12);
  return day;
}
