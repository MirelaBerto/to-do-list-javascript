import { greeting } from '../lib/groups.js';
import { initials } from '../lib/text.js';

export default function Greeting({ now, name }) {
  const clean = name?.trim();
  return (
    <header className="greeting-row">
      <div className="greeting-text">
        <span>{greeting(now)}</span>
        {clean && <strong data-testid="greeting-name">{clean}</strong>}
      </div>
      <div className="avatar" aria-hidden="true">{initials(clean)}</div>
    </header>
  );
}
