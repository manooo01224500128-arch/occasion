import { useState } from 'react';
import { centre, type IntroProps } from './common';

export default function Custom({ t, burst, done }: IntroProps) {
  const [n, setN] = useState(0);
  const lines = [
    t('There is a button. Please do not press it.', 'هناك زر. من فضلك لا تضغطه.'),
    t('You pressed it. That was very brave.', 'لقد ضغطته. يا لشجاعتك.'),
    t('Seriously, one more and something happens.', 'بجدية، ضغطة أخرى وسيحدث شيء.'),
    t('Well. Now you have done it.', 'حسناً. ها قد فعلتها.'),
  ];
  return (
    <div className="stack">
      <p key={n} className="lead terminal pop">{lines[n]}</p>
      {n < 3 ? <button className={`redbutton n${n}`} data-go onClick={e => { setN(n + 1); if (n === 2) burst(...centre(e)); }} aria-label={t('Mystery button', 'الزر الغامض')}>?</button>
        : <button className="btn pop" data-go onClick={done}>{t('Reveal the secret', 'اكشف السر')}</button>}
    </div>
  );
}
