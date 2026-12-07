import { formatDay } from '../lib/dates.js';
import { goalPace } from '../lib/groups.js';
import { useStore } from '../state/store.jsx';
import './goals.css';

export default function GoalCard({ goal, today, onOpen }) {
  const { dispatch } = useStore();
  const pct = Math.round((goal.current / goal.total) * 100);
  const pace = goalPace(goal, today);
  const step = (delta) => dispatch({ type: 'STEP_GOAL', id: goal.id, delta });

  return (
    <article className={`goal-card ${goal.area}`} data-testid="goal-card">
      <div className="goal-top">
        <button type="button" className="goal-title" onClick={() => onOpen?.(goal)}>
          <span className="goal-title-text">{goal.title}</span>
        </button>
        <div className="goal-steps">
          <button type="button" className="step-btn" onClick={() => step(-1)} disabled={goal.current <= 0} aria-label={`Diminuir ${goal.title}`}>−1</button>
          <button type="button" className="step-btn plus" onClick={() => step(1)} disabled={goal.current >= goal.total} aria-label={`Avançar ${goal.title}`}>+1</button>
        </div>
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={goal.total} aria-valuenow={goal.current}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="goal-info">
        <span>{goal.current}/{goal.total}{goal.unit ? ` ${goal.unit}` : ''} · {pct}% · {goal.area === 'trabalho' ? 'Trabalho' : 'Pessoal'}</span>
        {goal.deadline && <span>até {formatDay(goal.deadline, today)}</span>}
      </div>
      {pace && <p className="goal-pace">{pace}</p>}
    </article>
  );
}
