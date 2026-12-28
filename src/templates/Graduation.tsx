import { useState } from 'react';
import { LuGraduationCap } from 'react-icons/lu';
import { centre, type IntroProps } from './common';

export default function Graduation({ g, t, burst, done }: IntroProps) {
  const [thrown, setThrown] = useState(false);
  return (
    <div className="stack">
      <div className="newspaper">
        <p className="masthead">{t('THE DAILY ACHIEVER', 'جريدة الإنجاز')}</p>
        <p className="rule">{t('Special edition', 'عدد خاص')}</p>
        <h2 className={thrown ? 'pop' : 'blurred'}>{thrown ? t(`${g.to || 'Graduate'} graduates!`, `مبروك التخرج ${g.to}!`) : '▇▇▇▇▇ ▇▇▇!'}</h2>
      </div>
      <button className={`cap ${thrown ? 'tossed' : ''}`} data-go={!thrown || undefined} disabled={thrown} aria-label={t('Throw your cap', 'ارمِ قبعتك')}
        onClick={e => { setThrown(true); burst(...centre(e)); }}><LuGraduationCap /></button>
      {thrown ? <button className="btn pop" data-go onClick={done}>{t('Read the story', 'اقرأ القصة')}</button>
        : <p className="hint">{t('Throw your cap to print the headline', 'ارمِ قبعتك لطباعة العنوان')}</p>}
    </div>
  );
}
