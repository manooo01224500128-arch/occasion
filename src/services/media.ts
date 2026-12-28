// Image compression and original, code-generated music (no licences needed).
import { LIMITS } from './share';

export async function compressImage(file: File): Promise<string> {
  if (!/^image\//.test(file.type)) throw new Error('type');
  if (file.size > 15 * 1024 * 1024) throw new Error('big');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // Try smaller and smaller versions until one fits inside a link.
    for (const [side, q] of [[640, 0.72], [520, 0.66], [440, 0.6], [360, 0.55], [280, 0.5], [220, 0.45]]) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const x = c.getContext('2d')!;
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      let out = c.toDataURL('image/webp', q);
      if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q); // older iPhones
      if (out.length <= 24_000 && out.length <= LIMITS.photo) return out;
    }
    throw new Error('big');
  } finally { URL.revokeObjectURL(url); }
}

const TUNES: Record<string, { notes: number[]; beat: number; wave: OscillatorType }> = {
  'tune:1': { beat: 0.42, wave: 'triangle', notes: [72, 76, 79, 84, 79, 76, 74, 77, 81, 86, 81, 77] },
  'tune:2': { beat: 0.7, wave: 'sine', notes: [69, 72, 76, 71, 74, 79, 67, 71, 74, 72, 76, 81] },
  'tune:3': { beat: 0.55, wave: 'sine', notes: [62, 69, 74, 75, 74, 70, 69, 67, 69, 62, 67, 69] },
};

/** Must be called from a tap/click (browser autoplay rules). Returns a stop function. */
export function playMusic(src: string, onError: () => void): () => void {
  if (!src) return () => {};
  const tune = TUNES[src];
  if (!tune) {
    const a = new Audio(src);
    a.loop = true;
    a.onerror = onError;
    a.play().catch(onError);
    return () => { a.onerror = null; a.pause(); a.removeAttribute('src'); };
  }
  const Ctx = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctx) { onError(); return () => {}; }
  const ctx: AudioContext = new Ctx();
  let i = 0, next = ctx.currentTime + 0.1;
  const schedule = () => {
    while (next < ctx.currentTime + 1) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tune.wave;
      o.frequency.value = 440 * 2 ** ((tune.notes[i++ % tune.notes.length] - 69) / 12);
      g.gain.setValueAtTime(0, next);
      g.gain.linearRampToValueAtTime(0.08, next + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, next + tune.beat * 2.2);
      o.connect(g).connect(ctx.destination);
      o.start(next); o.stop(next + tune.beat * 2.3);
      next += tune.beat;
    }
  };
  schedule();
  const timer = setInterval(schedule, 250);
  return () => { clearInterval(timer); ctx.close(); };
}
