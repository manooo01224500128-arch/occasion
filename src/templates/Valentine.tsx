import { useEffect, useRef, useState } from 'react';
import type { IntroProps } from './common';

export default function Valentine({ g, t, burst, done }: IntroProps) {
  const [open, setOpen] = useState(false);
  const [fill, setFill] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => { clearInterval(timer.current); timer.current = undefined; };
  const hold = () => { if (!timer.current) timer.current = setInterval(() => setFill(f => Math.min(100, f + 4)), 50); };
  useEffect(() => stop, []);
  useEffect(() => { if (fill >= 100) { stop(); burst(); const id = setTimeout(done, 700); return () => clearTimeout(id); } }, [fill >= 100]);
  return (
    <div className="stack">
      {!open ? <>
        <div className="envelope pop">
          <span className="flap" />
          <span className="to">{g.to || t('You', 'أنت')}</span>
          <button className="seal" data-go onClick={() => { setOpen(true); burst(); }} aria-label={t('Break the seal', 'فك الختم')}>♥</button>
        </div>
        <p className="lead">{t('A letter has arrived. Break the seal.', 'وصلتك رسالة. فك الختم.')}</p>
      </> : <>
        <p className="lead">{t('Press and hold my heart', 'اضغط مطولاً على قلبي')}</p>
        <button className="bigheart pop" data-go style={{ '--fill': `${100 - fill}%`, '--grow': 1 + fill / 400 } as React.CSSProperties}
          onPointerDown={hold} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && hold()} onKeyUp={stop} onContextMenu={e => e.preventDefault()}
          aria-label={t('Hold to reveal the letter', 'اضغط مطولاً لإظهار الرسالة')}><span>♥</span></button>
        <p className="hint">{fill}%</p>
      </>}
    </div>
  );
}
