export function notifyKey(item) {
  return `${item.id}@${item.date}`;
}

// Itens de hoje cujo horário já chegou e que ainda não foram notificados.
export function dueNotifications(items, { today, now, notified }) {
  return items.filter(
    (it) => !it.done && it.date === today && it.time && it.time <= now && !notified[notifyKey(it)]
  );
}

export function shouldSendSummary(lastSummary, today) {
  return lastSummary !== today;
}

// Mantém só as chaves de hoje em diante, para o registro não crescer para sempre.
export function pruneNotified(notified, today) {
  return Object.fromEntries(Object.entries(notified).filter(([key]) => key.slice(-10) >= today));
}
