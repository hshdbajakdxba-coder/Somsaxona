import { useEffect, useRef } from 'react';
import { LANGS } from './i18n.js';

// Saytga kirganda ko'rinadigan animatsion intro: tandir qiziydi, somsalar
// birin-ketin yopishadi, bug' chiqadi, keyin nom va asosiy g'oya paydo bo'ladi.
// Enter / Esc / "Boshlash" bilan yopiladi; reduced-motion'da animatsiyasiz chiqadi.

const SOMSAS = [
  { x: 92, y: 104, r: -14 },
  { x: 120, y: 96, r: 4 },
  { x: 148, y: 106, r: 16 },
  { x: 100, y: 132, r: -6 },
  { x: 136, y: 134, r: 10 },
];

export default function Intro({ t, lang, setLang, onDone, hasGame, leaving }) {
  const btn = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => btn.current?.focus({ preventScroll: true }), 2600);
    const onKey = (e) => {
      if (e.key === 'Escape' || (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON')) onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(id); window.removeEventListener('keydown', onKey); };
  }, [onDone]);

  return (
    <div className={`intro ${leaving ? 'leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro-embers" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
      </div>

      <div className="intro-top">
        <div className="intro-langs" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button key={l.id} className={l.id === lang ? 'on' : ''} aria-pressed={l.id === lang}
              onClick={() => setLang(l.id)}>{l.id.toUpperCase()}</button>
          ))}
        </div>
        <button className="intro-skip" onClick={onDone}>{t('introSkip')}</button>
      </div>

      <div className="intro-stage">
        <svg className="intro-tandir" viewBox="0 0 240 230" aria-hidden>
          <defs>
            <radialGradient id="fire" cx="50%" cy="60%" r="65%">
              <stop offset="0%" stopColor="#ffe7a3" />
              <stop offset="35%" stopColor="#ffab3d" />
              <stop offset="75%" stopColor="#d9541f" />
              <stop offset="100%" stopColor="#5a1a0c" />
            </radialGradient>
            <linearGradient id="clay" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d9895c" />
              <stop offset="55%" stopColor="#b5532c" />
              <stop offset="100%" stopColor="#7a3219" />
            </linearGradient>
            <linearGradient id="somsa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe2a8" />
              <stop offset="100%" stopColor="#d9963f" />
            </linearGradient>
          </defs>

          <g className="steam">
            <path d="M96 52 C86 40 104 30 94 16" />
            <path d="M120 46 C110 32 130 22 120 6" />
            <path d="M144 52 C134 40 152 30 142 16" />
          </g>

          <ellipse className="tandir-shadow" cx="120" cy="214" rx="96" ry="10" />
          <path className="tandir-body" d="M28 206 C26 120 62 62 120 58 C178 62 214 120 212 206 Z" fill="url(#clay)" />
          <path className="tandir-line" d="M44 170 C60 150 180 150 196 170" />
          <path className="tandir-line" d="M52 196 C70 182 170 182 188 196" />

          <ellipse className="tandir-glow" cx="120" cy="120" rx="64" ry="54" />
          <ellipse cx="120" cy="120" rx="52" ry="44" fill="url(#fire)" className="tandir-mouth" />

          {SOMSAS.map((s, i) => (
            <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.r})`}>
              <g className="somsa" style={{ '--d': `${0.9 + i * 0.18}s` }}>
                <path d="M0 -11 L12 8 Q0 12 -12 8 Z" fill="url(#somsa)" />
                <circle cx="-2" cy="2" r="0.9" className="seed" />
                <circle cx="3" cy="4" r="0.9" className="seed" />
              </g>
            </g>
          ))}
        </svg>

        <div className="intro-text">
          <div className="intro-eyebrow">{t('introEyebrow')}</div>
          <h1 id="intro-title">{t('appTitle')}</h1>
          <p className="intro-lead">{t('introLead')}</p>
          <ul className="intro-points">
            <li style={{ '--d': '2.2s' }}><b>01</b>{t('introPoint1')}</li>
            <li style={{ '--d': '2.4s' }}><b>02</b>{t('introPoint2')}</li>
            <li style={{ '--d': '2.6s' }}><b>03</b>{t('introPoint3')}</li>
          </ul>
          <button ref={btn} className="primary intro-cta" onClick={onDone}>
            {hasGame ? t('introContinue') : t('introStart')} →
          </button>
        </div>
      </div>
    </div>
  );
}
