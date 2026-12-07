const OPTIONS = [
  { value: 'tudo', label: 'Tudo' },
  { value: 'trabalho', label: 'Trabalho' },
  { value: 'pessoal', label: 'Pessoal' },
];

export default function AreaFilter({ value, onChange }) {
  return (
    <div className="segmented" role="group" aria-label="Filtrar por área">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`segmented-btn ${o.value} ${value === o.value ? 'active' : ''}`}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
