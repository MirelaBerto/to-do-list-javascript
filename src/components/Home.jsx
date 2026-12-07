import { useCallback, useState } from 'react';
import { greeting, groupItems } from '../lib/groups.js';
import { useStore } from '../state/store.jsx';
import AreaFilter from './AreaFilter.jsx';
import EditPanel from './EditPanel.jsx';
import GoalCard from './GoalCard.jsx';
import ItemList from './ItemList.jsx';
import ItemRow from './ItemRow.jsx';
import QuickAdd from './QuickAdd.jsx';
import Toast from './Toast.jsx';

function summary(hoje, atrasado) {
  if (!hoje && !atrasado) return 'Nada para hoje 🎉';
  const parts = [`${hoje} ${hoje === 1 ? 'coisa' : 'coisas'} hoje`];
  if (atrasado) parts.push(`${atrasado} ${atrasado === 1 ? 'atrasada' : 'atrasadas'}`);
  return `Você tem ${parts.join(' e ')}.`;
}

export default function Home({ today, now, area, onAreaChange, onOpenGoal }) {
  const { state, dispatch } = useStore();
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  const g = groupItems(state.items, { today, area });
  const goals = state.goals.filter((goal) => goal.current < goal.total && (area === 'tudo' || goal.area === area));

  function toggle(item) {
    dispatch({ type: 'TOGGLE_ITEM', id: item.id, now: new Date().toISOString(), today });
    if (item.done) return;
    const message = item.repeat ? 'Feito! Próxima data agendada' : 'Concluído';
    setToast({ message, onUndo: () => dispatch({ type: 'RESTORE_ITEM', item }) });
  }

  const listProps = { today, onToggle: toggle, onOpen: setEditing };
  const empty = !state.items.length && !state.goals.length;

  return (
    <div className="layout">
      <div className="col-left">
        <p className="greeting">
          <strong>{greeting(now)}!</strong> {summary(g.hoje.length, g.atrasado.length)}
        </p>
        <QuickAdd today={today} />
        {goals.length > 0 && (
          <section className="block">
            <h2 className="block-title">Metas em andamento <span>{goals.length}</span></h2>
            <div className="goal-grid">
              {goals.map((goal) => <GoalCard key={goal.id} goal={goal} today={today} onOpen={onOpenGoal} />)}
            </div>
          </section>
        )}
      </div>

      <div className="col-right">
        <AreaFilter value={area} onChange={onAreaChange} />

        {empty && (
          <div className="card empty">
            <p>Comece escrevendo algo no chat, do seu jeito:</p>
            <ul>
              <li>entregar relatório até sexta #trabalho</li>
              <li>aniversário da Ana dia 15 às 20h</li>
              <li>igreja todo domingo às 18h</li>
              <li>meta: terminar curso de React 40 aulas até 31/03</li>
            </ul>
          </div>
        )}

        <ItemList title="Atrasado" items={g.atrasado} {...listProps} />
        <ItemList title="Hoje" items={g.hoje} showDate={false} {...listProps} />
        <ItemList title="Próximos 7 dias" items={g.proximos} {...listProps} />
        <ItemList title="Mais adiante" items={g.futuro} {...listProps} />
        <ItemList title="Sem data" items={g.semData} {...listProps} />

        {g.concluidos.length > 0 && (
          <details className="card done-section">
            <summary>Concluídos recentemente ({g.concluidos.length})</summary>
            <ul className="item-list">
              {g.concluidos.map((item) => (
                <ItemRow key={item.id} item={item} {...listProps} />
              ))}
            </ul>
          </details>
        )}
      </div>

      {editing && <EditPanel item={editing} onClose={() => setEditing(null)} />}
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
