import { useState } from 'react';
import { centre, type IntroProps } from './common';

const SPOTS = [[12, 22], [68, 8], [82, 55], [44, 76], [10, 66]];

export default function Ramadan({ t, burst, done }: IntroProps) {
  const [got, setGot] = useState<number[]>([]);
  const all = got.length === SPOTS.length;
  return (
    <div className="stack">
      <div className="nightsky">
        <div className="moon" style={{ opacity: 0.12 + got.length * 0.176 }} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={got.map(i => SPOTS[i].join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth=".4" strokeDasharray="1.5 1.5" />
        </svg>
        {SPOTS.map(([x, y], i) => (
          <button key={i} data-go={!got.includes(i) || undefined} className={`star ${got.includes(i) ? 'got' : ''}`} style={{ left: `${x}%`, top: `${y}%` }}
            aria-label={`${t('Star', 'نجمة')} ${i + 1}`} onClick={e => { if (!got.includes(i)) { setGot([...got, i]); burst(...centre(e)); } }}>✦</button>))}
      </div>
      {all ? <><p className="calligraphy pop">رمضان كريم</p><button className="btn pop" data-go onClick={done}>{t('Read your message', 'اقرأ رسالتك')}</button></>
        : <p className="lead">{t('Gather the five stars', 'اجمع النجوم الخمس')} · {got.length}/5</p>}
    </div>
  );
}
