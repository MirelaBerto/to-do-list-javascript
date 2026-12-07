import { longDate } from '../lib/dates.js';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function Hero({ today, hoje, atrasado, proximos, metas }) {
  return (
    <section className="hero" data-testid="hero" aria-label="Resumo do dia">
      <span className="hero-date">{longDate(today)}</span>
      <p className="hero-num">
        {hoje} <span>{hoje === 0 ? 'nada para hoje' : hoje === 1 ? 'coisa hoje' : 'coisas hoje'}</span>
      </p>
      <div className="hero-pills">
        {atrasado > 0 && <span className="pill-light">{plural(atrasado, 'atrasada', 'atrasadas')}</span>}
        <span>{plural(proximos, 'próximo', 'próximos')}</span>
        <span>{plural(metas, 'meta', 'metas')}</span>
      </div>
    </section>
  );
}
