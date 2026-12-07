import { formatDay } from '../lib/dates.js';
import { BriefcaseIcon, CheckIcon, UserIcon } from './icons.jsx';
import { AREA_LABEL, REPEAT_LABEL } from './labels.js';

export default function ItemRow({ item, today, onToggle, onOpen, showDate = true }) {
  const overdue = !item.done && item.date && item.date < today;
  const AreaIcon = item.area === 'trabalho' ? BriefcaseIcon : UserIcon;
  const sub = [AREA_LABEL[item.area], item.repeat && REPEAT_LABEL[item.repeat]].filter(Boolean).join(' · ');
  const dateLabel = showDate && item.date ? formatDay(item.date, today) : null;

  let icon = <AreaIcon />;
  if (item.done) icon = <CheckIcon />;
  else if (overdue) icon = '!';

  return (
    <li className={`item-row ${item.done ? 'is-done' : ''}`} data-testid="item-row">
      <button
        type="button"
        className={`item-icon ${item.done ? 'done' : ''} ${overdue ? 'overdue' : ''}`}
        aria-label={item.done ? `Reabrir ${item.title}` : `Concluir ${item.title}`}
        title={item.done ? 'Reabrir' : 'Concluir'}
        onClick={() => onToggle(item)}
      >
        {icon}
      </button>
      <button type="button" className="item-body" onClick={() => onOpen(item)}>
        <span className="item-text">
          <span className="item-title">{item.title}</span>
          <span className="item-sub">{sub}</span>
        </span>
        <span className="item-when">
          {overdue ? (
            <span className="pill-dark">{dateLabel}</span>
          ) : (
            <>
              {item.time && <span className="item-time">{item.time}</span>}
              {dateLabel && <span className="item-date">{dateLabel}</span>}
            </>
          )}
        </span>
      </button>
    </li>
  );
}
