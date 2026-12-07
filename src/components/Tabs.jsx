import { GearIcon, HomeIcon, TargetIcon } from './icons.jsx';

const TABS = [
  { value: 'inicio', label: 'Início', Icon: HomeIcon },
  { value: 'metas', label: 'Metas', Icon: TargetIcon },
];

// Pílula preta flutuante no rodapé (celular e computador).
export default function Tabs({ value, onChange, onSettings }) {
  return (
    <nav className="floating-nav" aria-label="Navegação">
      <div role="tablist" className="floating-tabs">
        {TABS.map(({ value: v, label, Icon }) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={value === v}
            className={`nav-tab ${value === v ? 'active' : ''}`}
            onClick={() => onChange(v)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <button type="button" className="nav-gear" aria-label="Configurações" onClick={onSettings}>
        <GearIcon />
      </button>
    </nav>
  );
}
