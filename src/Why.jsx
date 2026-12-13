import { fmt } from './i18n.js';

// Har bir matn kaliti uchun qaysi o'zgaruvchi qanday formatlanadi
const FMT = {
  whyUp: { from: 'mln', to: 'mln' },
  whyDown: { from: 'mln', to: 'mln' },
  whyFirst: { to: 'mln' },
  tipCapacity: { m: 'mln' },
  tipCashFlow: { profit: 'mln', cash: 'mln', debt: 'mln' },
  lessonLoanOpen: { m: 'mln' },
  tipIdle: { pct: 'raw' },
  lessonCapacity: { pct: 'raw' },
};

export function money(t, n) {
  const v = Math.abs(n) / 1e6;
  const s = v >= 10 ? Math.round(v).toString() : v.toFixed(1).replace('.', ',');
  return `${n < 0 ? '−' : ''}${s} ${t('mln')}`;
}

export function renderText(t, item) {
  const spec = FMT[item.key] || {};
  const vars = {};
  for (const [k, v] of Object.entries(item.vars || {})) {
    const kind = spec[k] || 'num';
    vars[k] = kind === 'mln' ? money(t, v) : kind === 'raw' ? v : fmt(v);
  }
  return t(item.key, vars);
}

export function WhyList({ t, items }) {
  if (!items?.length) return null;
  const [head, ...rest] = items;
  const drivers = rest.filter((x) => !x.tip);
  const tips = rest.filter((x) => x.tip);
  return (
    <div className="why">
      <div className="eyebrow">{t('whyTitle')}</div>
      <p className="why-head">{renderText(t, head)}</p>
      {drivers.length > 0 && (
        <ul className="why-list">
          {drivers.map((d, i) => (
            <li key={i}>
              <span>{renderText(t, d)}</span>
              <b className={d.impact >= 0 ? 'up' : 'down'}>{d.impact >= 0 ? '+' : ''}{money(t, d.impact)}</b>
            </li>
          ))}
        </ul>
      )}
      {tips.map((d, i) => <p key={i} className="why-tip">💡 {renderText(t, d)}</p>)}
    </div>
  );
}
