import { useStore } from '../state/store.jsx';
import GoalCard from './GoalCard.jsx';

export default function Goals({ today, area, onOpenGoal }) {
  const { state } = useStore();
  const visible = state.goals.filter((g) => area === 'tudo' || g.area === area);
  const active = visible.filter((g) => g.current < g.total);
  const achieved = visible.filter((g) => g.current >= g.total);

  return (
    <div className="goals-page">
      <div className="goals-head">
        <p className="greeting">Acompanhe seus objetivos de longo prazo, um passo por vez.</p>
        <button type="button" className="btn primary" onClick={() => onOpenGoal(null)}>+ Nova meta</button>
      </div>

      {!visible.length && (
        <div className="empty">
          <p>Nenhuma meta ainda. Crie pelo botão acima ou pelo chat da tela inicial:</p>
          <ul><li>meta: ler 12 livros até 31/12</li></ul>
        </div>
      )}

      {active.length > 0 && (
        <section className="item-section" aria-labelledby="goals-active">
          <h2 className="section-title" id="goals-active">Em andamento <span className="count">{active.length}</span></h2>
          <div className="goal-grid">
            {active.map((g) => <GoalCard key={g.id} goal={g} today={today} onOpen={onOpenGoal} />)}
          </div>
        </section>
      )}

      {achieved.length > 0 && (
        <section className="item-section achieved" aria-labelledby="goals-done">
          <h2 className="section-title" id="goals-done">Conquistadas 🏆 <span className="count">{achieved.length}</span></h2>
          <div className="goal-grid">
            {achieved.map((g) => <GoalCard key={g.id} goal={g} today={today} onOpen={onOpenGoal} />)}
          </div>
        </section>
      )}
    </div>
  );
}
