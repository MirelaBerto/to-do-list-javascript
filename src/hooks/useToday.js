import { useEffect, useState } from 'react';
import { toDay } from '../lib/dates.js';

// Atualiza a cada minuto para o painel virar de dia sozinho à meia-noite.
export function useToday() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return { today: toDay(now), now };
}
