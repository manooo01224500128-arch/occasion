import { useEffect, useState } from 'react';
import { LuTrophy } from 'react-icons/lu';
import { centre, type IntroProps } from './common';

export default function Congrats({ t, burst, done }: IntroProps) {
  const [claps, setClaps] = useState(0);
  const full = claps >= 8;
  useEffect(() => { if (full) { const id = setTimeout(done, 1800); return () => clearTimeout(id); } }, [full]);
  return (
    <div className="stack">
      <div className="stage">
        <LuTrophy className="trophy" />
        <span className="curtain left" style={{ transform: `translateX(${-claps * 12.5}%)` }} />
        <span className="curtain right" style={{ transform: `translateX(${claps * 12.5}%)` }} />
      </div>
      <div className="meter" role="progressbar" aria-valuenow={claps} aria-valuemax={8}><span style={{ width: `${claps * 12.5}%` }} /></div>
      {!full ? <button key={claps} className="clap" data-go aria-label={t('Applaud', 'صفّق')}
        onClick={e => { const n = claps + 1; setClaps(n); if (n % 4 === 0) burst(...centre(e)); }}>👏</button>
        : <button className="btn pop" data-go onClick={done}>{t('Continue', 'متابعة')}</button>}
      <p className="hint">{full ? t('What a performance!', 'يا له من أداء!') : t('Tap to applaud', 'انقر للتصفيق')}</p>
    </div>
  );
}
