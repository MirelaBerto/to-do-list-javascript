import { addDays, daysInMonth, makeDay } from './dates.js';

function addMonths(day, months, anchorDay) {
  let [y, m, d] = day.split('-').map(Number);
  if (anchorDay) d = anchorDay;
  m += months;
  y += Math.floor((m - 1) / 12);
  m = ((m - 1) % 12) + 1;
  return makeDay(y, m, Math.min(d, daysInMonth(y, m)));
}

// anchorDay: dia do mês original, para não "grudar" no dia 28 depois de fevereiro.
export function nextOccurrence(day, repeat, anchorDay = null) {
  if (repeat === 'semanal') return addDays(day, 7);
  if (repeat === 'mensal') return addMonths(day, 1, anchorDay);
  if (repeat === 'anual') return addMonths(day, 12, anchorDay);
  return day;
}
