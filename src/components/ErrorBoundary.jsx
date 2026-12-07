import { Component } from 'react';
import { STORAGE_KEY } from '../state/storage.js';

// Se algo quebrar na tela, mostra opções de recuperação em vez de uma página em branco.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  download = () => {
    const raw = localStorage.getItem(STORAGE_KEY) ?? '{}';
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'planner-mb-dados.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  reset = () => {
    if (!window.confirm('Apagar os dados deste navegador e recomeçar?')) return;
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="app">
        <div className="empty">
          <p><strong>Algo deu errado ao mostrar o planner.</strong></p>
          <p>Seus dados continuam salvos. Você pode baixá-los antes de tentar recomeçar.</p>
          <div className="settings-actions">
            <button type="button" className="btn" onClick={this.download}>Baixar meus dados</button>
            <button type="button" className="btn danger-ghost" onClick={this.reset}>Recomeçar</button>
          </div>
        </div>
      </div>
    );
  }
}
