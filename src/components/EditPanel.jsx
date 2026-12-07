import { useState } from 'react';
import { useStore } from '../state/store.jsx';
import Modal from './Modal.jsx';

export default function EditPanel({ item, onClose }) {
  const { dispatch } = useStore();
  const [form, setForm] = useState({
    title: item.title,
    date: item.date ?? '',
    time: item.time ?? '',
    area: item.area,
    repeat: item.repeat ?? '',
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function save(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    dispatch({
      type: 'UPDATE_ITEM',
      id: item.id,
      changes: {
        title: form.title.trim(),
        date: form.date || null,
        time: form.time || null,
        area: form.area,
        repeat: form.repeat && form.date ? form.repeat : null,
        repeatDay: form.date === (item.date ?? '') ? item.repeatDay ?? null : null,
      },
    });
    onClose();
  }

  function remove() {
    if (window.confirm(`Excluir "${item.title}"?`)) {
      dispatch({ type: 'DELETE_ITEM', id: item.id });
      onClose();
    }
  }

  return (
    <Modal title="Editar" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <label>Título<input value={form.title} onChange={set('title')} autoFocus /></label>
        <div className="form-row">
          <label>Data<input type="date" value={form.date} onChange={set('date')} /></label>
          <label>Horário<input type="time" value={form.time} onChange={set('time')} /></label>
        </div>
        <div className="form-row">
          <label>Área
            <select value={form.area} onChange={set('area')}>
              <option value="pessoal">Pessoal</option>
              <option value="trabalho">Trabalho</option>
            </select>
          </label>
          <label>Repetir
            <select value={form.repeat} onChange={set('repeat')} disabled={!form.date}>
              <option value="">Não repete</option>
              <option value="semanal">Toda semana</option>
              <option value="mensal">Todo mês</option>
              <option value="anual">Todo ano</option>
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button type="button" className="btn danger-ghost" onClick={remove}>Excluir</button>
          <button type="submit" className="btn primary">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
