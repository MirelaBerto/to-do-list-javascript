import { useEffect, useState } from 'react';

// O navegador dispara "beforeinstallprompt" logo ao carregar, antes de a tela de
// Configurações existir; por isso o evento é guardado aqui, fora do React.
let deferred = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn(deferred));

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault?.();
    deferred = e;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    notify();
  });
}

function isStandalone() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export function useInstall() {
  const [prompt, setPrompt] = useState(deferred);

  useEffect(() => {
    listeners.add(setPrompt);
    setPrompt(deferred);
    return () => listeners.delete(setPrompt);
  }, []);

  async function install() {
    if (!deferred) return;
    const e = deferred;
    deferred = null;
    notify();
    await e.prompt();
    await e.userChoice?.catch(() => {});
  }

  return { canInstall: Boolean(prompt), installed: isStandalone(), install };
}
