import { useMemo, useRef, useState } from 'react';
import { formatDay } from '../lib/dates.js';
import { parseInput } from '../lib/parseInput.js';
import { newGoal, newItem } from '../state/reducer.js';
import { useStore } from '../state/store.jsx';
import { ArrowUpIcon, RepeatIcon, XIcon } from './icons.jsx';
import { AREA_LABEL, REPEAT_LABEL } from './labels.js';
import './quickadd.css';

export default function QuickAdd({ today }) {
  const { state, dispatch } = useStore();
  const [text, setText] = useState('');
  const [ignore, setIgnore] = useState([]);
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);
  const area = state.settings.lastArea;

  const parsed = useMemo(
    () => parseInput(text, { today, defaultArea: area, ignore }),
    [text, today, area, ignore]
  );

  function setArea(next) {
    dispatch({ type: 'SET_SETTINGS', changes: { lastArea: next } });
  }

  function drop(field) {
    setIgnore((list) => [...list, field]);
    inputRef.current?.focus();
  }

  function submit() {
    if (!parsed.title) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    if (parsed.kind === 'goal') {
      const { title, area: a, total, unit, deadline } = parsed;
      dispatch({ type: 'ADD_GOAL', goal: newGoal({ title, area: a, total, unit, deadline }) });
    } else {
      const { title, area: a, date, time, repeat } = parsed;
      dispatch({ type: 'ADD_ITEM', item: newItem({ title, area: a, date, time, repeat }) });
    }
    setText('');
    setIgnore([]);
  }

  const chips = [];
  if (text.trim()) {
    if (parsed.kind === 'goal') {
      chips.push({ key: 'goal', label: `Meta · 0/${parsed.total}${parsed.unit ? ` ${parsed.unit}` : ''}` });
      if (parsed.deadline) chips.push({ key: 'date', label: `até ${formatDay(parsed.deadline, today)}`, removable: true });
    } else {
      if (parsed.date) chips.push({ key: 'date', label: formatDay(parsed.date, today), removable: true });
      if (parsed.time) chips.push({ key: 'time', label: parsed.time, removable: true });
      if (parsed.repeat) chips.push({ key: 'repeat', label: REPEAT_LABEL[parsed.repeat], icon: <RepeatIcon />, removable: true });
    }
    chips.push({ key: 'area', label: AREA_LABEL[parsed.area], area: parsed.area });
  }

  return (
    <div className={`quickadd ${shake ? 'shake' : ''}`}>
      <div className="quickadd-row">
        <input
          ref={inputRef}
          className="quickadd-input"
          aria-label="Anote algo"
          placeholder='Anote algo… ex: "entregar relatório sexta #trabalho"'
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (!e.target.value.trim()) setIgnore([]);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
            if (e.key === 'Escape') { setText(''); setIgnore([]); }
          }}
          autoComplete="off"
        />
        <button type="button" className="quickadd-send" onClick={submit} aria-label="Adicionar">
          <ArrowUpIcon />
        </button>
      </div>
      <div className="quickadd-meta">
        <div className="area-toggle" role="group" aria-label="Área padrão">
          {['pessoal', 'trabalho'].map((a) => (
            <button
              key={a}
              type="button"
              className={`area-toggle-btn ${a} ${area === a ? 'active' : ''}`}
              aria-pressed={area === a}
              onClick={() => setArea(a)}
            >
              {AREA_LABEL[a]}
            </button>
          ))}
        </div>
        <div className="preview" data-testid="preview" aria-live="polite">
          {chips.length === 0 && <span className="preview-hint">dica: hoje, amanhã, sexta, dia 15, 20/12, às 19h, todo domingo, #trabalho, meta: …</span>}
          {chips.map((c) => (
            <span key={c.key} className={`chip ${c.area ?? ''}`}>
              {c.icon}
              {c.label}
              {c.removable && (
                <button type="button" className="chip-x" aria-label={`Remover ${c.label}`} onClick={() => drop(c.key === 'date' ? 'date' : c.key)}>
                  <XIcon />
                </button>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
