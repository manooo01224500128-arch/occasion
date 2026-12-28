import { useEffect, useState } from 'react';
import type { IntroProps } from './common';

export default function NewYear({ t, burst, done, reduced }: IntroProps) {
  const [n, setN] = useState<number | null>(null);
  const [shots, setShots] = useState(0);
  useEffect(() => {
    if (n === null || n === 0) return;
    const id = setTimeout(() => setN(n - 1), reduced ? 250 : 900);
    return () => clearTimeout(id);
  }, [n]);
  useEffect(() => { if (n === 0) burst(); }, [n]);
  const year = new Date().getMonth() > 9 ? new Date().getFullYear() + 1 : new Date().getFullYear();
  if (n !== 0) return (
    <div className="stack">
      <div className="dial">{n === null ? <span className="clock-face" /> : <span key={n} className="count pop">{n}</span>}</div>
      {n === null && <button className="btn" data-go onClick={() => setN(5)}>{t('Start the countdown', 'ابدأ العد التنازلي')}</button>}
    </div>
  );
  return (
    <div className="stack">
      <button className="sky" data-go aria-label={t('Launch a firework', 'أطلق ألعاباً نارية')} onClick={e => {
        const r = e.currentTarget.closest('[data-experience]')!.getBoundingClientRect();
        burst(e.clientX ? e.clientX - r.left : undefined, e.clientY ? e.clientY - r.top : undefined); setShots(shots + 1);
      }}>
        <span className="year pop">{year}</span>
        <span className="hint">{t('Tap the sky to launch fireworks', 'المس السماء لإطلاق الألعاب النارية')}</span>
      </button>
      {shots >= 2 && <button className="btn pop" data-go onClick={done}>{t('Open your wish', 'افتح أمنيتك')}</button>}
    </div>
  );
}
