import { useState } from 'react';
import { centre, type IntroProps } from './common';

export default function Birthday({ t, burst, done }: IntroProps) {
  const [taps, setTaps] = useState(0);
  const [out, setOut] = useState([false, false, false]);
  const open = taps >= 3, dark = out.every(Boolean);
  return (
    <div className="stack">
      <div className="balloons" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <span key={i} className={`balloon b${i}`} />)}</div>
      {!open ? <>
        <p className="lead">{t('A present for you. Tap it three times!', 'هدية لك. انقر عليها ثلاث مرات!')}</p>
        <button key={taps} className="gift shake" data-go onClick={e => { setTaps(taps + 1); if (taps === 2) burst(...centre(e)); }} aria-label={t('Unwrap the gift', 'افتح الهدية')}>
          <span className="lid" style={{ transform: `translateY(${-taps * 6}px) rotate(${taps * -4}deg)` }} /><span className="box" />
        </button>
        <p className="hint">{taps} / 3</p>
      </> : <>
        <p className="lead">{dark ? t('Wish made ✨', 'تمنيت أمنية ✨') : t('Make a wish, then tap each candle', 'تمنَّ أمنية ثم المس كل شمعة')}</p>
        <div className="cake pop">
          <div className="candles">{out.map((o, i) => (
            <button key={i} className="candle" data-go={!o || undefined} onClick={e => { if (o) return; const n = out.map((v, j) => v || j === i); setOut(n); if (n.every(Boolean)) burst(...centre(e)); }} aria-label={`${t('Blow out candle', 'أطفئ الشمعة')} ${i + 1}`}>
              <span className={o ? 'smoke' : 'flame'} />
            </button>))}
          </div>
          <span className="tier t1" /><span className="tier t2" />
        </div>
        {dark && <button className="btn pop" data-go onClick={done}>{t('Read your card', 'اقرأ بطاقتك')}</button>}
      </>}
    </div>
  );
}
