import ItemRow from './ItemRow.jsx';

export default function ItemList({ title, items, today, onToggle, onOpen, showDate }) {
  if (!items.length) return null;
  return (
    <section className="card list-card">
      <h2 className="list-title">
        {title} <span>{items.length}</span>
      </h2>
      <ul className="item-list">
        {items.map((item) => (
          <ItemRow key={item.id} item={item} today={today} onToggle={onToggle} onOpen={onOpen} showDate={showDate} />
        ))}
      </ul>
    </section>
  );
}
