import { useState } from 'react';
import AreaFilter from './components/AreaFilter.jsx';
import GoalForm from './components/GoalForm.jsx';
import Goals from './components/Goals.jsx';
import Home from './components/Home.jsx';
import Settings from './components/Settings.jsx';
import { GearIcon } from './components/icons.jsx';
import Tabs from './components/Tabs.jsx';
import { useReminders } from './hooks/useReminders.js';
import { useToday } from './hooks/useToday.js';
import './components/app.css';

export default function App() {
  const { today, now } = useToday();
  const [area, setArea] = useState('tudo');
  const [tab, setTab] = useState('inicio');
  // undefined = fechado, null = nova meta, objeto = editar meta
  const [goalForm, setGoalForm] = useState(undefined);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useReminders({ today, now });

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">Planner <span>| MB</span></h1>
        <Tabs value={tab} onChange={setTab} />
        <div className="header-actions">
          <AreaFilter value={area} onChange={setArea} />
          <button type="button" className="icon-btn" aria-label="Configurações" onClick={() => setSettingsOpen(true)}>
            <GearIcon />
          </button>
        </div>
      </header>
      <main className="app-main">
        {tab === 'inicio'
          ? <Home today={today} now={now} area={area} onOpenGoal={setGoalForm} />
          : <Goals today={today} area={area} onOpenGoal={setGoalForm} />}
      </main>
      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
      {goalForm !== undefined && <GoalForm goal={goalForm} onClose={() => setGoalForm(undefined)} />}
    </div>
  );
}
