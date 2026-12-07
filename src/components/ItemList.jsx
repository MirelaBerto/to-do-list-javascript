import ItemRow from './ItemRow.jsx';

export default function ItemList({ title, items, today, tone, onToggle, onOpen, showDate }) {
  if (!items.length) return null;
  return (
    <section className={`item-section ${tone ?? ''}`}>
      <h2 className="section-title">
        {title} <span className="count">{items.length}</span>
      </h2>
      <ul className="item-list">
        {items.map((item) => (
          <ItemRow key={item.id} item={item} today={today} onToggle={onToggle} onOpen={onOpen} showDate={showDate} />
        ))}
      </ul>
    </section>
  );
}
