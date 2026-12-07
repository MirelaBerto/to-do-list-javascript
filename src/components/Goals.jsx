import { useStore } from '../state/store.jsx';
import AreaFilter from './AreaFilter.jsx';
import GoalCard from './GoalCard.jsx';

export default function Goals({ today, area, onAreaChange, onOpenGoal }) {
  const { state } = useStore();
  const visible = state.goals.filter((g) => area === 'tudo' || g.area === area);
  const active = visible.filter((g) => g.current < g.total);
  const achieved = visible.filter((g) => g.current >= g.total);

  return (
    <div className="layout">
      <div className="col-left">
        <div className="page-head">
          <h1 className="page-title">Metas</h1>
          <p className="muted">Acompanhe seus objetivos de longo prazo, um passo por vez.</p>
          <button type="button" className="btn primary wide" onClick={() => onOpenGoal(null)}>+ Nova meta</button>
        </div>
      </div>

      <div className="col-right">
        <AreaFilter value={area} onChange={onAreaChange} />

        {!visible.length && (
          <div className="card empty">
            <p>Nenhuma meta ainda. Crie pelo botão ou pelo chat da tela inicial:</p>
            <ul><li>meta: ler 12 livros até 31/12</li></ul>
          </div>
        )}

        {active.length > 0 && (
          <section className="block" aria-labelledby="goals-active">
            <h2 className="block-title" id="goals-active">Em andamento <span>{active.length}</span></h2>
            <div className="goal-grid">
              {active.map((g) => <GoalCard key={g.id} goal={g} today={today} onOpen={onOpenGoal} />)}
            </div>
          </section>
        )}

        {achieved.length > 0 && (
          <section className="block achieved" aria-labelledby="goals-done">
            <h2 className="block-title" id="goals-done">Conquistadas 🏆 <span>{achieved.length}</span></h2>
            <div className="goal-grid">
              {achieved.map((g) => <GoalCard key={g.id} goal={g} today={today} onOpen={onOpenGoal} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
