import { useState } from 'react';
import AreaFilter from './components/AreaFilter.jsx';
import Home from './components/Home.jsx';
import { useToday } from './hooks/useToday.js';
import './components/app.css';

export default function App() {
  const { today, now } = useToday();
  const [area, setArea] = useState('tudo');

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">Planner <span>| MB</span></h1>
        <AreaFilter value={area} onChange={setArea} />
      </header>
      <main className="app-main">
        <Home today={today} now={now} area={area} />
      </main>
    </div>
  );
}
