import { useEffect, useRef } from 'react';
import { groupItems } from '../lib/groups.js';
import { dueNotifications, notifyKey, pruneNotified, shouldSendSummary } from '../lib/notifications.js';
import { useStore } from '../state/store.jsx';

function canNotify(enabled) {
  return enabled && typeof Notification !== 'undefined' && Notification.permission === 'granted';
}

export function useReminders({ today, now }) {
  const { state, dispatch } = useStore();
  const stateRef = useRef(state);
  stateRef.current = state;
  const minute = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  useEffect(() => {
    const { items, settings } = stateRef.current;
    if (!canNotify(settings.notifications)) return;

    const changes = {};
    if (shouldSendSummary(settings.lastSummary, today)) {
      const g = groupItems(items, { today, area: 'tudo' });
      const body = `Hoje: ${g.hoje.length} ${g.hoje.length === 1 ? 'item' : 'itens'}` +
        (g.atrasado.length ? `, ${g.atrasado.length} ${g.atrasado.length === 1 ? 'atrasado' : 'atrasados'}` : '');
      new Notification('Planner | MB', { body });
      changes.lastSummary = today;
    }

    const due = dueNotifications(items, { today, now: minute, notified: settings.notified });
    if (due.length) {
      const notified = pruneNotified(settings.notified, today);
      for (const it of due) {
        new Notification(it.title, { body: `Agora: ${it.time}` });
        notified[notifyKey(it)] = true;
      }
      changes.notified = notified;
    }

    if (Object.keys(changes).length) dispatch({ type: 'SET_SETTINGS', changes });
  }, [today, minute, state.settings.notifications, dispatch]);
}
