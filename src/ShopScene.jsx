import { useEffect, useState } from 'react';
import { fmt } from './i18n.js';

// "Jonli" somsaxona: navbat uzunligi, ishchilar, takomillashtirishlar va mijozlar
// fikri joriy qarorlarga qarab darhol o'zgaradi (slayder surilganda ham).

const COLORS = ['#3f6e8c', '#8c3f5a', '#5a7d3f', '#7d5a3f', '#4f4f8c', '#8c6f3f', '#3f8c7d', '#6b3f8c', '#8c4f3f', '#3f5a8c', '#7a7a3f', '#5c3f3f'];
const MAX_QUEUE = 9;

export function reactions(t, game, decision, p) {
  const ratio = p.demandPerDay / Math.max(1, p.capacityPerDay);
  const customer = [];
  const staff = [];
  if (decision.meatG < 40) customer.push(t('rMeatLow'));
  if (decision.price > 11500) customer.push(t('rPriceHigh'));
  if (ratio > 1.05) customer.push(t('rQueue'));
  if (decision.meatG >= 55) customer.push(t('rMeatHigh'));
  if (decision.price <= 9000) customer.push(t('rPriceLow'));
  if (ratio < 0.6) customer.push(t('rEmpty'));
  if (decision.marketing >= 1000000) customer.push(t('rAds'));
  if (game.upgrades?.tea) customer.push(t('rTea'));
  if (!customer.length) customer.push(t('rTasty'), t('rRegular'));
  if (decision.wageMult < 0.95) staff.push(t('rWageLow'));
  else if (game.morale < 35) staff.push(t('rTired'));
  else if (ratio > 1.1) staff.push(t('rBusy'));
  else if (decision.wageMult >= 1.15) staff.push(t('rWageHigh'));
  return { customer, staff };
}

function Person({ x, color, cap, i, leaving }) {
  return (
    <g transform={`translate(${x} 0)`}>
     <g className={`person ${leaving ? 'leaving' : ''}`} style={{ '--i': i }}>
      <g className="person-bob">
        <rect x="-11" y="168" width="22" height="34" rx="9" fill={color} />
        <rect x="-8" y="198" width="6" height="16" rx="3" fill="#2b211a" />
        <rect x="2" y="198" width="6" height="16" rx="3" fill="#2b211a" />
        <circle cx="0" cy="157" r="10" fill="#e8b98f" />
        {cap && <path d="M-10 153 Q0 141 10 153 Z" fill="#1f1a16" />}
        {cap && <path d="M-6 150 L6 150" stroke="#f2e8dc" strokeWidth="1" strokeDasharray="2 2" />}
      </g>
     </g>
    </g>
  );
}

function Baker({ x, i }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className="baker" style={{ '--i': i }}>
        <rect x="-10" y="120" width="20" height="26" rx="8" fill="#f6efe6" />
        <circle cx="0" cy="110" r="9" fill="#d9a57a" />
        <rect x="-8" y="96" width="16" height="7" rx="3" fill="#ffffff" />
      </g>
    </g>
  );
}

function Tandir({ x, scale = 1 }) {
  return (
    <g transform={`translate(${x} 150) scale(${scale})`}>
      <path d="M-26 0 C-26 -30 -14 -44 0 -45 C14 -44 26 -30 26 0 Z" fill="#b5532c" />
      <ellipse cx="0" cy="-22" rx="12" ry="10" className="scene-fire" />
    </g>
  );
}

export default function ShopScene({ t, game, decision, p }) {
  const ratio = p.demandPerDay / Math.max(1, p.capacityPerDay);
  const want = Math.max(1, Math.round(ratio * 5.5));
  const shown = Math.min(want, MAX_QUEUE);
  const overflow = want - shown;
  const leaving = ratio > 1.05 ? Math.min(2, Math.ceil((ratio - 1) * 6)) : 0;
  const up = game.upgrades || {};
  const bakers = Math.min(game.staff.bakers, 4);
  const { customer, staff } = reactions(t, game, decision, p);

  // Fikrlar bir necha soniyada almashib turadi
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 3200);
    return () => clearInterval(id);
  }, []);
  const bubble = customer[tick % customer.length];
  const bubble2 = customer.length > 1 ? customer[(tick + 1) % customer.length] : null;
  const staffBubble = staff.length ? staff[tick % staff.length] : null;

  const queueX = (i) => 470 + i * 34;
  const served = Math.min(100, Math.round((p.capacityPerDay / Math.max(1, p.demandPerDay)) * 100));

  return (
    <div className="card scene-card">
      <div className="scene" role="img" aria-label={`${game.name}: ${t('sceneDemand', { d: fmt(p.demandPerDay), c: fmt(p.capacityPerDay) })}`}>
        <svg viewBox="0 0 800 240" className="scene-svg" aria-hidden>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="sky-top" />
              <stop offset="100%" className="sky-bottom" />
            </linearGradient>
          </defs>
          <rect width="800" height="240" fill="url(#sky)" />
          {up.branch && (
            <g className="branch-bg">
              <rect x="640" y="70" width="120" height="80" rx="4" />
              <rect x="652" y="58" width="96" height="16" rx="3" className="branch-sign" />
              <text x="700" y="70" textAnchor="middle">2</text>
            </g>
          )}
          <rect y="214" width="800" height="26" className="ground" />
          <rect y="208" width="800" height="8" className="curb" />

          {/* Bino */}
          <rect x="40" y="62" width="400" height="148" className="wall" />
          <rect x="40" y="200" width="400" height="10" className="wall-base" />
          <g className={`awning ${up.renovation ? 'fresh' : ''}`}>
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={`M${40 + i * 40} 62 h40 v16 q-20 10 -40 0 z`} className={i % 2 ? 'stripe-a' : 'stripe-b'} />
            ))}
          </g>
          <rect x="110" y="22" width="260" height="34" rx="6" className={`sign ${up.renovation ? 'lit' : ''}`} />
          <text x="240" y="45" textAnchor="middle" className="sign-text">{game.name}</text>
          {up.renovation && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={122 + i * 29.5} cy="22" r="2.6" className="bulb" style={{ '--i': i }} />)}
          <rect x="356" y="0" width="14" height="22" className="chimney" />
          <g className="scene-steam">
            <path d="M363 -2 c-6 -8 6 -14 0 -22" />
            <path d="M366 -4 c-6 -8 6 -14 0 -22" />
          </g>

          {/* Oyna va ichkari */}
          <rect x="62" y="92" width="290" height="104" rx="6" className="window" />
          <Tandir x={102} />
          {up.tandir2 && <Tandir x={160} scale={0.9} />}
          {Array.from({ length: bakers }, (_, i) => <Baker key={i} x={up.tandir2 ? 210 + i * 32 : 160 + i * 34} i={i} />)}
          <rect x="62" y="150" width="290" height="46" className="counter" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${260 + i * 16} 150 l7 -11 l7 11 z`} className="tray-somsa" />)}
          {up.tea && (
            <g transform="translate(232 150)">
              <ellipse cx="0" cy="-8" rx="13" ry="10" className="teapot" />
              <path d="M12 -10 q10 -2 12 -10" className="teapot-spout" />
              <rect x="-4" y="-21" width="8" height="4" rx="2" className="teapot" />
            </g>
          )}

          {/* Eshik */}
          <rect x="374" y="96" width="50" height="114" rx="4" className="door" />
          <circle cx="414" cy="156" r="3" className="knob" />

          {/* Navbat */}
          {Array.from({ length: shown }, (_, i) => (
            <Person key={i} i={i} x={queueX(i)} color={COLORS[(i * 5 + game.week) % COLORS.length]} cap={(i + game.week) % 3 === 0} />
          ))}
          {Array.from({ length: leaving }, (_, i) => (
            <Person key={`l${i}`} i={i} x={queueX(shown) + 30 + i * 36} color={COLORS[(i + 7) % COLORS.length]} leaving />
          ))}

          {up.delivery && (
            <g transform="translate(724 0)" className="scooter">
              <circle cx="-16" cy="206" r="8" className="wheel" />
              <circle cx="20" cy="206" r="8" className="wheel" />
              <path d="M-18 196 h30 l10 -16 h6" className="scooter-body" />
              <rect x="-26" y="168" width="28" height="24" rx="3" className="delivery-box" />
            </g>
          )}
        </svg>

        {bubble && <div className="bubble" key={`a${tick}`} style={{ left: '61%', top: '22%' }}>{bubble}</div>}
        {bubble2 && shown > 3 && <div className="bubble alt" key={`b${tick}`} style={{ left: '76%', top: '38%' }}>{bubble2}</div>}
        {staffBubble && <div className="bubble staff" key={`s${tick}`} style={{ left: '30%', top: '50%' }}>{staffBubble}</div>}
        {overflow > 0 && <div className="queue-more">+{overflow}</div>}
      </div>

      <div className="scene-meter">
        <span>{t('sceneDemand', { d: fmt(p.demandPerDay), c: fmt(p.capacityPerDay) })}</span>
        <div className="meter-track" title={`${served}%`}>
          <i className={ratio > 1.02 ? 'over' : ''} style={{ width: `${Math.min(100, served)}%` }} />
        </div>
        <span className={ratio > 1.02 ? 'down' : 'muted'}>
          {ratio > 1.02 ? t('sceneShort', { n: fmt(p.demandPerDay - p.capacityPerDay) }) : t('sceneOk')}
        </span>
      </div>
    </div>
  );
}
