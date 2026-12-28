import { useState } from 'react';
import { centre, type IntroProps } from './common';

export default function Friendship({ g, t, burst, done }: IntroProps) {
  const icons = ['☕', '🎶', '😂'];
  const words = [t('Those talks', 'تلك الأحاديث'), t('Our songs', 'أغانينا'), t('That laugh', 'تلك الضحكة')];
  const [seen, setSeen] = useState([false, false, false]);
  return (
    <div className="stack">
      <p className="lead">{t('Turn over every photo', 'اقلب كل الصور')}</p>
      <div className="table">
        {seen.map((s, i) => (
          <button key={i} data-go={!s || undefined} className={`polaroid p${i} ${s ? 'flipped' : ''}`} aria-label={`${t('Photo', 'صورة')} ${i + 1}`}
            onClick={e => { if (!s) burst(...centre(e)); setSeen(seen.map((v, j) => v || j === i)); }}>
            <span className="inner">
              <span className="back">?</span>
              <span className="front">{g.photos[i] ? <img src={g.photos[i]} alt="" referrerPolicy="no-referrer" /> : <b>{icons[i]}</b>}<em>{words[i]}</em></span>
            </span>
          </button>))}
      </div>
      {seen.every(Boolean) && <button className="btn pop" data-go onClick={done}>{t('And one more thing…', 'وهناك شيء آخر…')}</button>}
    </div>
  );
}
