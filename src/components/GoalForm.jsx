import { useState } from 'react';
import { newGoal } from '../state/reducer.js';
import { useStore } from '../state/store.jsx';
import Modal from './Modal.jsx';

export default function GoalForm({ goal, onClose }) {
  const { state, dispatch } = useStore();
  const [form, setForm] = useState({
    title: goal?.title ?? '',
    total: String(goal?.total ?? 10),
    unit: goal?.unit ?? '',
    deadline: goal?.deadline ?? '',
    area: goal?.area ?? state.settings.lastArea,
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function save(e) {
    e.preventDefault();
    const title = form.title.trim();
    const total = Math.max(1, Math.floor(Number(form.total)) || 1);
    if (!title) return;
    const fields = { title, total, unit: form.unit.trim() || null, deadline: form.deadline || null, area: form.area };
    if (goal) {
      dispatch({ type: 'UPDATE_GOAL', id: goal.id, changes: { ...fields, current: Math.min(goal.current, total) } });
    } else {
      dispatch({ type: 'ADD_GOAL', goal: newGoal(fields) });
    }
    onClose();
  }

  function remove() {
    if (window.confirm(`Excluir a meta "${goal.title}"?`)) {
      dispatch({ type: 'DELETE_GOAL', id: goal.id });
      onClose();
    }
  }

  return (
    <Modal title={goal ? 'Editar meta' : 'Nova meta'} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <label>Título<input value={form.title} onChange={set('title')} placeholder="Ex: Concluir curso de React" autoFocus /></label>
        <div className="form-row">
          <label>Total<input type="number" min="1" value={form.total} onChange={set('total')} /></label>
          <label>Unidade<input value={form.unit} onChange={set('unit')} placeholder="aulas, livros, km…" /></label>
        </div>
        <div className="form-row">
          <label>Prazo<input type="date" value={form.deadline} onChange={set('deadline')} /></label>
          <label>Área
            <select value={form.area} onChange={set('area')}>
              <option value="pessoal">Pessoal</option>
              <option value="trabalho">Trabalho</option>
            </select>
          </label>
        </div>
        <div className="form-actions">
          {goal ? <button type="button" className="btn danger-ghost" onClick={remove}>Excluir</button> : <span />}
          <button type="submit" className="btn primary">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
