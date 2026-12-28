import { useState } from 'react';
import { centre, type IntroProps } from './common';

const Lantern = () => (
  <svg viewBox="0 0 60 120" aria-hidden="true">
    <path d="M30 0v18" stroke="currentColor" strokeWidth="2" />
    <path d="M18 30q12-18 24 0z M16 32h28v5H16z M16 84h28v5H16z M22 91h16l-8 16z" fill="currentColor" />
    <path className="glass" d="M18 38h24l8 22-8 23H18l-8-23z" stroke="currentColor" strokeWidth="3" />
    <path d="M30 38v45M19 40q-8 20 0 41M41 40q8 20 0 41" stroke="currentColor" strokeWidth="1.5" fill="none" />
  </svg>
);

export default function Eid({ t, burst, done }: IntroProps) {
  const [lit, setLit] = useState([false, false, false]);
  const all = lit.every(Boolean);
  return (
    <div className="stack">
      <div className={`crescent ${all ? 'risen' : ''}`} aria-hidden="true" />
      <div className="lanterns">
        {lit.map((l, i) => (
          <button key={i} data-go={!l || undefined} className={`lantern l${i} ${l ? 'lit' : ''}`} aria-label={`${t('Light lantern', 'أضئ الفانوس')} ${i + 1}`}
            onClick={e => { if (l) return; const n = lit.map((v, j) => v || j === i); setLit(n); burst(...centre(e)); }}><Lantern /></button>))}
      </div>
      {all ? <><p className="calligraphy pop">عيد مبارك</p><button className="btn pop" data-go onClick={done}>{t('Open your Eid greeting', 'افتح تهنئة العيد')}</button></>
        : <p className="lead">{t('Light the three lanterns', 'أضئ الفوانيس الثلاثة')}</p>}
    </div>
  );
}
