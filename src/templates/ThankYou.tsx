import { useState } from 'react';
import { LuDroplets } from 'react-icons/lu';
import { centre, type IntroProps } from './common';

const HEADS = ['#e85d75', '#f4a340', '#8e6bd1', '#e2577f', '#f2c230'];

export default function ThankYou({ t, burst, done }: IntroProps) {
  const [water, setWater] = useState(0);
  return (
    <div className="stack">
      <div className="garden" aria-hidden="true">
        {HEADS.map((c, i) => (
          <div key={i} className="flower" style={{ height: `${[62, 82, 100, 76, 58][i] * (0.12 + water * 0.293)}%` }}>
            <span className={`head ${water === 3 ? 'open' : ''}`} style={{ color: c }}>
              {[0, 60, 120, 180, 240, 300].map(a => <i key={a} style={{ transform: `rotate(${a}deg) translateY(-11px)` }} />)}<b />
            </span>
          </div>))}
      </div>
      <span className="soil" />
      {water < 3
        ? <button className="btn" data-go onClick={e => { setWater(water + 1); if (water === 2) burst(...centre(e)); }}><LuDroplets /> {t('Water the garden', 'اسقِ الحديقة')} ({water}/3)</button>
        : <button className="btn pop" data-go onClick={done}>{t('Pick the card', 'خذ البطاقة')}</button>}
    </div>
  );
}
