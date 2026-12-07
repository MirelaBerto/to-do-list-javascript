import { addDays, diffDays, toDay } from './dates.js';

function compareItems(a, b) {
  if ((a.date ?? '') !== (b.date ?? '')) return (a.date ?? '') < (b.date ?? '') ? -1 : 1;
  if (a.time !== b.time) {
    if (!a.time) return 1;
    if (!b.time) return -1;
    return a.time < b.time ? -1 : 1;
  }
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
}

export function groupItems(items, { today, area = 'tudo' }) {
  const groups = { atrasado: [], hoje: [], proximos: [], futuro: [], semData: [], concluidos: [] };
  const weekEnd = addDays(today, 7);
  const recentStart = addDays(today, -7);

  for (const item of items) {
    if (area !== 'tudo' && item.area !== area) continue;
    if (item.done) {
      if (item.doneAt && toDay(new Date(item.doneAt)) >= recentStart) groups.concluidos.push(item);
    } else if (!item.date) groups.semData.push(item);
    else if (item.date < today) groups.atrasado.push(item);
    else if (item.date === today) groups.hoje.push(item);
    else if (item.date <= weekEnd) groups.proximos.push(item);
    else groups.futuro.push(item);
  }

  for (const key of Object.keys(groups)) groups[key].sort(compareItems);
  groups.concluidos.sort((a, b) => (a.doneAt < b.doneAt ? 1 : -1));
  return groups;
}

export function greeting(now) {
  const h = now.getHours();
  if (h >= 5 && h <= 11) return 'Bom dia';
  if (h >= 12 && h <= 17) return 'Boa tarde';
  return 'Boa noite';
}

export function goalPace(goal, today) {
  if (!goal.deadline || goal.current >= goal.total) return null;
  const days = diffDays(today, goal.deadline);
  if (days < 0) return 'Prazo encerrado';
  const remaining = goal.total - goal.current;
  const weeks = Math.max(1, Math.ceil(days / 7));
  const perWeek = Math.ceil(remaining / weeks);
  const unit = goal.unit ? ` ${goal.unit}` : '';
  return `faltam ${remaining}${unit} em ${weeks} ${weeks === 1 ? 'semana' : 'semanas'} ≈ ${perWeek}/semana`;
}
