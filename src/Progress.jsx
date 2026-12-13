import { useEffect } from 'react';
import { MISSIONS, UPGRADES, upgradeBlock, missionById } from './data/progress.js';
import { fmt } from './i18n.js';

const txt = (v, lang) => v?.[lang] ?? v?.uz ?? '';
const mln = (n) => {
  const v = n / 1000000;
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',');
};

export function starCount(game) {
  return Object.keys(game.missionsDone || {}).length;
}

export function MissionsCard({ t, lang, game }) {
  const done = game.missionsDone || {};
  const open = MISSIONS.filter((m) => !done[m.id]).slice(0, 3);
  const finished = MISSIONS.filter((m) => done[m.id]);
  return (
    <div className="card missions">
      <div className="kpi-head">
        <h3>{t('missionsTitle')}</h3>
        <span className="stars" aria-label={`${finished.length} / ${MISSIONS.length}`}>
          ★ {finished.length}<span className="muted"> / {MISSIONS.length}</span>
        </span>
      </div>
      {open.length === 0 && <p className="muted">{t('missionsAllDone')}</p>}
      <ul className="mission-list">
        {open.map((m) => {
          const [cur, target] = m.progress(game);
          const pct = Math.max(0, Math.min(100, (cur / target) * 100));
          return (
            <li key={m.id}>
              <div className="mission-top">
                <b>{txt(m.title, lang)}</b>
                <span className="muted small">{target > 1 ? `${fmtProgress(cur)} / ${fmtProgress(target)}` : ''}</span>
              </div>
              <div className="muted small">{txt(m.hint, lang)}</div>
              <div className="mission-bar"><i style={{ width: `${pct}%` }} /></div>
            </li>
          );
        })}
      </ul>
      {finished.length > 0 && (
        <div className="chips done-chips">
          {finished.map((m) => <span key={m.id} className="chip done">★ {txt(m.title, lang)}</span>)}
        </div>
      )}
    </div>
  );
}

const fmtProgress = (n) => (n >= 1000 ? fmt(n) : Math.floor(n * 10) / 10);

export function UpgradesCard({ t, lang, game, onBuy }) {
  return (
    <div className="card upgrades">
      <h3>{t('upgradesTitle')}</h3>
      <p className="muted small">{t('upgradesHint')}</p>
      <ul className="upgrade-list">
        {UPGRADES.map((u) => {
          const block = upgradeBlock(game, u.id);
          const ownedWeek = game.upgrades?.[u.id];
          let status = null;
          if (block === 'owned') status = t('upOwned', { w: ownedWeek });
          else if (block === 'week') status = t('upFromWeek', { w: u.unlock.week });
          else if (block === 'requires') status = t('upRequires', { x: txt(UPGRADES.find((x) => x.id === u.unlock.requires)?.name, lang) });
          else if (block === 'rep') status = t('upNeedRep', { r: u.unlock.rep });
          return (
            <li key={u.id} className={`upgrade ${block === 'owned' ? 'owned' : ''} ${block && block !== 'cash' && block !== 'owned' ? 'locked' : ''}`}>
              <span className="upgrade-icon" aria-hidden>{u.icon}</span>
              <div className="upgrade-body">
                <div className="upgrade-top">
                  <b>{txt(u.name, lang)}</b>
                  <span className="upgrade-cost">{mln(u.cost)} {t('mlnSom')}</span>
                </div>
                <p className="small muted">{txt(u.desc, lang)}</p>
                {status ? (
                  <span className={`upgrade-status ${block === 'owned' ? 'up' : ''}`}>{block === 'owned' ? '✓ ' : '🔒 '}{status}</span>
                ) : (
                  <button className="buy" disabled={block === 'cash'} onClick={() => onBuy(u.id)}>
                    {block === 'cash' ? t('upNoCash') : t('upBuy', { c: mln(u.cost) })}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Missiya bajarilganda chiqadigan bildirishnoma
export function MissionToast({ t, lang, ids, onClose }) {
  useEffect(() => {
    if (!ids.length) return undefined;
    const id = setTimeout(onClose, 4200);
    return () => clearTimeout(id);
  }, [ids, onClose]);
  if (!ids.length) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      <div className="confetti" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
      </div>
      <div className="toast-star" aria-hidden>★</div>
      <div>
        <div className="eyebrow">{t('missionDone')}</div>
        {ids.map((id) => <b key={id} className="toast-title">{txt(missionById[id]?.title, lang)}</b>)}
      </div>
      <button className="toast-x" aria-label="OK" onClick={onClose}>×</button>
    </div>
  );
}

// ---------- Bank krediti ----------
export function LoanCard({ t, game, onTake, onRepay, cfg, loanPayment }) {
  const loan = game.loan;
  const money = (n) => `${mln(n)} ${t('mlnSom')}`;
  if (loan) {
    const paidPct = Math.round((1 - loan.balance / loan.amount) * 100);
    return (
      <div className="card loan">
        <div className="kpi-head">
          <h3>{t('loanTitle')}</h3>
          <span className="pill">{t('loanWeeksLeft', { w: loan.weeksLeft })}</span>
        </div>
        <div className="loan-stats">
          <div><span className="muted small">{t('loanBalance')}</span><b>{fmt(loan.balance)}</b></div>
          <div><span className="muted small">{t('loanPayment')}</span><b>{fmt(loan.payment)}</b></div>
        </div>
        <div className="mission-bar"><i style={{ width: `${paidPct}%` }} /></div>
        <button className="buy" disabled={game.cash < loan.balance} onClick={onRepay}>
          {game.cash < loan.balance ? t('loanNoCash') : t('loanRepay', { b: money(loan.balance) })}
        </button>
      </div>
    );
  }
  return (
    <div className="card loan">
      <h3>{t('loanTitle')}</h3>
      <p className="muted small">{t('loanHint', { r: Math.round(cfg.annualRate * 100), w: cfg.termWeeks })}</p>
      <div className="loan-options">
        {cfg.amounts.map((a) => {
          const p = loanPayment(a);
          return (
            <button key={a} className="loan-opt" onClick={() => onTake(a)}>
              <b>{t('loanTake', { a: mln(a) })}</b>
              <span className="small">{t('loanPerWeek', { p: fmt(p) })}</span>
              <span className="small muted">{t('loanTotalInterest', { i: money(p * cfg.termWeeks - a) })}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
