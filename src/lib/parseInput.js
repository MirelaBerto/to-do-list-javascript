import { addDays, isValidDay, makeDay, nextDayOfMonth, nextWeekday } from './dates.js';

const WEEKDAY_INDEX = {
  domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6,
};
const WEEKDAY = '(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:-feira)?';
const START = '(?<![\\p{L}\\d])';
const END = '(?![\\p{L}\\d])';
const TRAILING_CONNECTORS = new Set(['ate', 'na', 'no', 'dia', 'as', 'de', 'em', 'para', 'pra', 'a', 'e']);
const HOLE = '\u0000';
// "segunda via", "quarta parte"… são ordinais, não dias da semana.
const ORDINAL_NEXT = /^\s+(via|chamada|parte|vez|opcao|etapa|fase|edicao|tentativa|rodada|versao)(?![\p{L}\d])/u;
// "1/2 kg" é fração, não data.
const AFTER_FRACTION = /^\s*(kg|g|l|ml|xicaras?|copos?|colher(es)?|pizza|bolo)(?![\p{L}\d])/u;
const after = (str, m) => str.slice(m.index + m[0].length);

// Minúsculas e sem acento, caractere por caractere (mesmo comprimento do original).
function normalize(text) {
  return Array.from(text, (ch) => ch.toLowerCase().normalize('NFD')[0]).join('');
}

function re(source) {
  return new RegExp(`${START}${source}${END}`, 'u');
}

/**
 * Interpreta uma frase do chat rápido.
 * @returns {{kind:'item', title, area, date, time, repeat} | {kind:'goal', title, area, total, unit, deadline}}
 */
export function parseInput(text, { today, defaultArea = 'pessoal', ignore = [] }) {
  const skip = new Set(ignore);
  const chars = Array.from(text);
  let avail = normalize(text);
  const original = chars;

  // Tenta casar `regex` no texto ainda disponível; se `handler` aceitar, remove o trecho.
  function take(regex, handler) {
    const m = regex.exec(avail);
    if (!m) return false;
    if (handler(m) === false) return false;
    avail = avail.slice(0, m.index) + HOLE.repeat(m[0].length) + avail.slice(m.index + m[0].length);
    return true;
  }

  let kind = 'item';
  let area = defaultArea;
  let date = null;
  let time = null;
  let repeat = null;
  let total = 1;
  let unit = null;
  let unitStart = -1;
  let unitLen = 0;

  take(/^\s*meta\s*:/u, () => { kind = 'goal'; });

  take(re('#(trabalho|pessoal|t|p)'), (m) => {
    area = m[1].startsWith('t') ? 'trabalho' : 'pessoal';
  });

  // Repetição
  if (!skip.has('repeat')) {
    take(re('todo ano'), () => { repeat = 'anual'; });
    take(re('todo mes'), () => { repeat = 'mensal'; });
    take(re('toda semana'), () => { repeat = 'semanal'; });
    take(re(`tod[oa] ${WEEKDAY}`), (m) => {
      repeat = 'semanal';
      date = nextWeekday(today, WEEKDAY_INDEX[m[1]]);
    });
  }

  // Datas relativas
  if (!skip.has('date')) {
    if (!date) take(re('(?:para |pra )?depois de amanha'), () => { date = addDays(today, 2); });
    if (!date) take(re('(?:para |pra )?amanha'), () => { date = addDays(today, 1); });
    if (!date) take(re('(?:para |pra )?hoje'), () => { date = today; });

    // dd/mm ou dd/mm/aaaa
    if (!date) {
      take(/(?<![\d/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?![\d/])/u, (m) => {
        if (/nota\s*$/u.test(avail.slice(0, m.index)) || AFTER_FRACTION.test(after(avail, m))) return false;
        const d = Number(m[1]);
        const mo = Number(m[2]);
        let y = m[3] ? Number(m[3]) : Number(today.slice(0, 4));
        if (!m[3] && makeDay(y, mo, d) < today) y += 1;
        if (!isValidDay(y, mo, d)) return false;
        date = makeDay(y, mo, d);
      });
    }

    // dia N
    if (!date) {
      take(re('dia (\\d{1,2})'), (m) => {
        const found = nextDayOfMonth(today, Number(m[1]));
        if (!found) return false;
        date = found;
      });
    }

    // Dia da semana
    if (!date) {
      take(re(`(?:(?:na|no|ate|para|pra) )?${WEEKDAY}`), (m) => {
        if (ORDINAL_NEXT.test(after(avail, m))) return false;
        date = nextWeekday(today, WEEKDAY_INDEX[m[1]]);
      });
    }
  }

  if (kind === 'goal') {
    take(/(?<![\p{L}\d])(\d+) (\p{L}+)/u, (m) => {
      total = Math.max(1, Number(m[1]));
      const start = m.index + m[1].length + 1;
      unit = original.slice(start, start + m[2].length).join('');
      unitStart = start;
      unitLen = m[2].length;
    });
  } else if (!skip.has('time')) {
    // Horário: "às 19h", "19h30", "19:30"
    take(/(?<![\p{L}\d])(?:(as) )?(\d{1,2})(?::(\d{2})|h(\d{2})?)(?![\p{L}\d])/u, (m) => {
      const h = Number(m[2]);
      const min = Number(m[3] ?? m[4] ?? 0);
      // "estudar 2h" é duração; "às 2h" ou "2:00" é horário.
      if (!m[1] && m[3] === undefined && m[4] === undefined && h <= 6) return false;
      if (h > 23 || min > 59) return false;
      time = `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    });
  }
  if (kind === 'item' && (time || repeat) && !date && !skip.has('date')) date = today;

  let title = buildTitle(original, avail);
  // "meta: ler 12 livros" → "Ler livros" em vez de só "Ler".
  if (unit && title.split(' ').length <= 1) {
    avail = avail.slice(0, unitStart) + 'x'.repeat(unitLen) + avail.slice(unitStart + unitLen);
    title = buildTitle(original, avail);
  }

  if (kind === 'goal') {
    return { kind, title, area, total, unit, deadline: date };
  }
  return { kind, title, area, date, time, repeat };
}

function buildTitle(original, avail) {
  const kept = Array.from(avail, (ch, i) => (ch === HOLE ? ' ' : original[i])).join('');
  const words = kept.split(/\s+/).filter(Boolean);
  while (words.length && TRAILING_CONNECTORS.has(normalize(words[words.length - 1]))) words.pop();
  const title = words.join(' ');
  return title ? title[0].toUpperCase() + title.slice(1) : '';
}
