export function notifyKey(item) {
  return `${item.id}@${item.date}`;
}

const LATE_LIMIT_MIN = 15;
const toMinutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

// Itens de hoje cujo horário chegou há no máximo 15 min e que ainda não foram notificados.
// (Evita uma rajada de avisos antigos ao abrir o app no meio do dia.)
export function dueNotifications(items, { today, now, notified }) {
  return items.filter((it) => {
    if (it.done || it.date !== today || !it.time || notified[notifyKey(it)]) return false;
    const late = toMinutes(now) - toMinutes(it.time);
    return late >= 0 && late <= LATE_LIMIT_MIN;
  });
}

export function shouldSendSummary(lastSummary, today) {
  return lastSummary !== today;
}

// Mantém só as chaves de hoje em diante, para o registro não crescer para sempre.
export function pruneNotified(notified, today) {
  return Object.fromEntries(Object.entries(notified).filter(([key]) => key.slice(-10) >= today));
}
