import { formatDay } from '../lib/dates.js';
import { CheckIcon, RepeatIcon } from './icons.jsx';
import { AREA_LABEL } from './labels.js';

export default function ItemRow({ item, today, onToggle, onOpen, showDate = true }) {
  const overdue = !item.done && item.date && item.date < today;
  return (
    <li className={`item-row ${item.done ? 'done' : ''}`} data-testid="item-row">
      <button
        type="button"
        className={`item-check ${item.area}`}
        aria-label={item.done ? `Reabrir ${item.title}` : `Concluir ${item.title}`}
        onClick={() => onToggle(item)}
      >
        <CheckIcon />
      </button>
      <button type="button" className="item-body" onClick={() => onOpen(item)}>
        <span className="item-title">{item.title}</span>
        <span className="item-meta">
          <span className={`area-dot ${item.area}`} title={AREA_LABEL[item.area]} />
          {item.repeat && <RepeatIcon className="item-repeat" />}
          {showDate && item.date && <span className={overdue ? 'overdue' : ''}>{formatDay(item.date, today)}</span>}
          {item.time && <span className="item-time">{item.time}</span>}
        </span>
      </button>
    </li>
  );
}
