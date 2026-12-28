// Lightweight canvas particles: floating decorations and tap-to-launch bursts.
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface FxHandle { burst(x?: number, y?: number): void; }
interface P { x: number; y: number; vx: number; vy: number; s: number; r: number; vr: number; color: string; kind: string; life: number; }

function draw(c: CanvasRenderingContext2D, p: P) {
  const s = p.s;
  c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.color; c.beginPath();
  if (p.kind === 'hearts') {
    c.moveTo(0, s * 0.8);
    c.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 0.6, -s * 1.1, 0, -s * 0.35);
    c.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.4, -s * 0.1, 0, s * 0.8);
  } else if (p.kind === 'stars') {
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, d = i % 2 ? s * 0.28 : s; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
  } else if (p.kind === 'petals') c.ellipse(0, 0, s * 0.45, s, 0, 0, 7);
  else if (p.kind === 'spark') c.arc(0, 0, s * 0.3, 0, 7);
  else c.rect(-s / 2, -s / 3, s, s * 0.6);
  c.fill(); c.restore();
}

export const Effects = forwardRef<FxHandle, { kind: string; colors: string[]; motion: string; reduced: boolean }>(
  function Effects({ kind, colors, motion, reduced }, ref) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const bursts = useRef<P[]>([]);
    const off = reduced || motion === 'still';
    const pick = () => colors[Math.floor(Math.random() * colors.length)];

    useImperativeHandle(ref, () => ({
      burst(x, y) {
        const el = canvas.current;
        if (!el || off) return;
        const bx = x ?? el.clientWidth / 2, by = y ?? el.clientHeight * 0.4;
        const color = pick();
        for (let i = 0; i < (motion === 'gentle' ? 30 : 70) && bursts.current.length < 500; i++) {
          const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 5;
          const k = kind === 'none' ? 'spark' : kind === 'stars' ? 'spark' : kind;
          bursts.current.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, s: 5 + Math.random() * 7, r: a, vr: Math.random() * 0.3 - 0.15, color: i % 3 ? color : pick(), kind: k, life: 90 + Math.random() * 40 });
        }
      },
    }));

    useEffect(() => {
      const el = canvas.current!, c = el.getContext('2d')!;
      let frame = 0, ambient: P[] = [];
      const size = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        el.width = el.clientWidth * dpr; el.height = el.clientHeight * dpr;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(el);
      if (off) return () => ro.disconnect();
      const up = kind === 'hearts';
      const count = kind === 'none' ? 0 : motion === 'gentle' ? 14 : 34;
      ambient = Array.from({ length: count }, () => ({
        x: Math.random() * el.clientWidth, y: Math.random() * el.clientHeight, vx: Math.random() * 0.4 - 0.2,
        vy: kind === 'stars' ? 0 : (up ? -1 : 1) * (0.3 + Math.random() * 0.6), s: 3 + Math.random() * 6,
        r: up ? 0 : Math.random() * 6, vr: up ? 0 : Math.random() * 0.03 - 0.015, color: pick(), kind, life: Math.random() * 300,
      }));
      const tick = () => {
        const w = el.clientWidth, h = el.clientHeight;
        c.clearRect(0, 0, w, h);
        for (const p of ambient) {
          p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
          if (p.y > h + 10) p.y = -10;
          if (p.y < -10) p.y = h + 10;
          c.globalAlpha = p.kind === 'stars' ? 0.3 + 0.5 * Math.abs(Math.sin(p.life / 40)) : 0.55;
          draw(c, p);
        }
        bursts.current = bursts.current.filter(p => p.life-- > 0);
        for (const p of bursts.current) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.vx *= 0.985; p.r += p.vr;
          c.globalAlpha = Math.min(1, p.life / 40);
          draw(c, p);
        }
        c.globalAlpha = 1;
        frame = requestAnimationFrame(tick);
      };
      tick();
      return () => { cancelAnimationFrame(frame); ro.disconnect(); };
    }, [kind, motion, off, colors.join()]);

    return <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-hidden="true" />;
  });
