import { HomeIcon, TargetIcon } from './icons.jsx';

const TABS = [
  { value: 'inicio', label: 'Início', Icon: HomeIcon },
  { value: 'metas', label: 'Metas', Icon: TargetIcon },
];

export default function Tabs({ value, onChange }) {
  return (
    <nav className="tabs" role="tablist" aria-label="Seções">
      {TABS.map(({ value: v, label, Icon }) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          className={`tab ${value === v ? 'active' : ''}`}
          onClick={() => onChange(v)}
        >
          <Icon />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
