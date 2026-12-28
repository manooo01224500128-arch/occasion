import { useEffect, useRef, useState } from 'react';
import type { IntroProps } from './common';

export default function Apology({ g, t, burst, done }: IntroProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [wiped, setWiped] = useState(0);
  const down = useRef(false);
  useEffect(() => {
    const c = canvas.current!, x = c.getContext('2d')!;
    c.width = 300; c.height = 360;
    const fog = x.createLinearGradient(0, 0, 300, 360);
    fog.addColorStop(0, '#cfdbe4'); fog.addColorStop(1, '#8fa5b6');
    x.fillStyle = fog; x.fillRect(0, 0, 300, 360);
    x.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < 140; i++) { x.beginPath(); x.ellipse(Math.random() * 300, Math.random() * 360, 1.5, 2 + Math.random() * 4, 0, 0, 7); x.fill(); }
  }, []);
  const rub = (px: number, py: number) => {
    const x = canvas.current!.getContext('2d')!;
    x.globalCompositeOperation = 'destination-out';
    x.beginPath(); x.arc(px, py, 34, 0, 7); x.fill();
    setWiped(w => w + 1);
  };
  const move = (e: React.PointerEvent) => {
    if (!down.current) return;
    const r = canvas.current!.getBoundingClientRect();
    rub(((e.clientX - r.left) / r.width) * 300, ((e.clientY - r.top) / r.height) * 360);
  };
  const clear = wiped >= 30;
  useEffect(() => { if (clear) burst(); }, [clear]);
  return (
    <div className="stack">
      <div className="window">
        <p>{g.title || t('I am sorry', 'أنا آسف')}</p>
        <canvas ref={canvas} className={clear ? 'gone' : ''} onPointerDown={e => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
          onPointerMove={move} onPointerUp={() => (down.current = false)} onPointerCancel={() => (down.current = false)} aria-hidden="true" />
      </div>
      {clear ? <button className="btn pop" data-go onClick={done}>{t('Hear me out', 'اسمعني')}</button> : <>
        <p className="hint">{t('Wipe the glass with your finger', 'امسح الزجاج بإصبعك')}</p>
        <button className="link" data-go onClick={() => setWiped(30)}>{t('Clear it for me', 'امسحه عني')}</button>
      </>}
    </div>
  );
}
