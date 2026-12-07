// Dias são strings locais 'YYYY-MM-DD'. Nunca usar toISOString() para um dia.

const WEEKDAYS_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const pad = (n) => String(n).padStart(2, '0');

export function toDay(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDay(day) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day, n) {
  const date = parseDay(day);
  date.setDate(date.getDate() + n);
  return toDay(date);
}

export function diffDays(a, b) {
  const ms = Date.UTC(...ymd(b)) - Date.UTC(...ymd(a));
  return Math.round(ms / 86400000);
}

function ymd(day) {
  const [y, m, d] = day.split('-').map(Number);
  return [y, m - 1, d];
}

export function daysInMonth(y, m) {
  return new Date(y, m, 0).getDate();
}

export function isValidDay(y, m, d) {
  return Number.isInteger(y) && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

export function makeDay(y, m, d) {
  return `${y}-${pad(m)}-${pad(d)}`;
}

export function nextWeekday(today, weekday) {
  const current = parseDay(today).getDay();
  return addDays(today, (weekday - current + 7) % 7);
}

export function nextDayOfMonth(today, d) {
  if (!Number.isInteger(d) || d < 1 || d > 31) return null;
  let [y, m] = today.split('-').map(Number);
  const todayNum = Number(today.slice(8));
  if (d < todayNum) m += 1;
  for (let i = 0; i < 13; i++) {
    if (m > 12) { m = 1; y += 1; }
    if (isValidDay(y, m, d)) return makeDay(y, m, d);
    m += 1;
  }
  return null;
}

export function formatDay(day, today) {
  const diff = diffDays(today, day);
  if (diff === 0) return 'hoje';
  if (diff === 1) return 'amanhã';
  if (diff === -1) return 'ontem';
  const date = parseDay(day);
  const label = `${WEEKDAYS_SHORT[date.getDay()]} ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
  return day.slice(0, 4) === today.slice(0, 4) ? label : `${label}/${day.slice(2, 4)}`;
}

const WEEKDAYS_LONG = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function longDate(day) {
  const date = parseDay(day);
  return `${WEEKDAYS_LONG[date.getDay()]}, ${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}
