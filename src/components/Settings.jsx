import { useState } from 'react';
import { toDay } from '../lib/dates.js';
import { validateBackup } from '../state/storage.js';
import { useStore } from '../state/store.jsx';
import Modal from './Modal.jsx';

const supported = typeof Notification !== 'undefined';

export default function Settings({ onClose }) {
  const { state, dispatch } = useStore();
  const [message, setMessage] = useState(null);
  const permission = supported ? Notification.permission : 'unsupported';
  const enabled = state.settings.notifications && permission === 'granted';

  async function toggleNotifications() {
    if (enabled) {
      dispatch({ type: 'SET_SETTINGS', changes: { notifications: false } });
      return;
    }
    if (!supported) return setMessage('Este navegador não suporta notificações.');
    const result = await Notification.requestPermission();
    if (result === 'granted') {
      dispatch({ type: 'SET_SETTINGS', changes: { notifications: true } });
      setMessage(null);
    } else {
      setMessage('Notificações bloqueadas no navegador');
    }
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planner-mb-backup-${toDay(new Date())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importBackup(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    let next = null;
    try {
      next = validateBackup(JSON.parse(await file.text()));
    } catch {
      next = null;
    }
    if (!next) return setMessage('Arquivo inválido');
    if (!window.confirm('Substituir todos os dados?')) return;
    dispatch({ type: 'REPLACE_ALL', state: next });
    onClose();
  }

  return (
    <Modal title="Configurações" onClose={onClose}>
      <div className="settings">
        <section>
          <h3>Perfil</h3>
          <label className="field">
            Como quer ser chamada?
            <input
              value={state.settings.name}
              maxLength={40}
              placeholder="Seu nome"
              onChange={(e) => dispatch({ type: 'SET_SETTINGS', changes: { name: e.target.value } })}
            />
          </label>
        </section>
        <section>
          <h3>Lembretes</h3>
          <label className="switch-row">
            <span>
              Notificações do navegador
              <small>Avisa no horário dos compromissos e mostra um resumo do dia. Funciona com a aba aberta.</small>
            </span>
            <input type="checkbox" role="switch" checked={enabled} onChange={toggleNotifications} />
          </label>
        </section>
        <section>
          <h3>Backup</h3>
          <p className="muted">Seus dados ficam salvos neste navegador. Exporte para guardar ou levar para outro computador.</p>
          <div className="settings-actions">
            <button type="button" className="btn" onClick={exportBackup}>Exportar backup</button>
            <label className="btn file-btn">
              Importar backup
              <input type="file" accept="application/json,.json" onChange={importBackup} />
            </label>
          </div>
        </section>
        {message && <p className="settings-message" role="alert">{message}</p>}
      </div>
    </Modal>
  );
}
