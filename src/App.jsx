import { useState } from 'react';
import GoalForm from './components/GoalForm.jsx';
import Goals from './components/Goals.jsx';
import Home from './components/Home.jsx';
import Settings from './components/Settings.jsx';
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

  const pageProps = { today, area, onAreaChange: setArea, onOpenGoal: setGoalForm };

  return (
    <div className="app">
      {tab === 'inicio' ? <Home now={now} {...pageProps} /> : <Goals {...pageProps} />}
      <Tabs value={tab} onChange={setTab} onSettings={() => setSettingsOpen(true)} />
      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
      {goalForm !== undefined && <GoalForm goal={goalForm} onClose={() => setGoalForm(undefined)} />}
    </div>
  );
}
