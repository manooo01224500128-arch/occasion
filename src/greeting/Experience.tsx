// The full recipient experience: opening interaction → message → surprise → photos → finale.
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { LuRotateCcw, LuSkipForward, LuVolume2, LuVolumeX } from 'react-icons/lu';
import type { Greeting, TemplateId } from '../types';
import { getTemplate, PALETTES } from '../data/options';
import { playMusic } from '../services/media';
import { Effects, type FxHandle } from './Effects';
import type { IntroProps } from '../templates/common';
import Birthday from '../templates/Birthday';
import NewYear from '../templates/NewYear';
import Valentine from '../templates/Valentine';
import Friendship from '../templates/Friendship';
import Graduation from '../templates/Graduation';
import Congrats from '../templates/Congrats';
import Eid from '../templates/Eid';
import Ramadan from '../templates/Ramadan';
import Anniversary from '../templates/Anniversary';
import ThankYou from '../templates/ThankYou';
import Apology from '../templates/Apology';
import Custom from '../templates/Custom';

const INTROS: Record<TemplateId, ComponentType<IntroProps>> = {
  birthday: Birthday, newyear: NewYear, valentine: Valentine, friendship: Friendship, graduation: Graduation, congrats: Congrats,
  eid: Eid, ramadan: Ramadan, anniversary: Anniversary, thankyou: ThankYou, apology: Apology, custom: Custom,
};

const useReducedMotion = () => {
  const q = window.matchMedia('(prefers-reduced-motion: reduce)');
  const [v, set] = useState(q.matches);
  useEffect(() => { const f = () => set(q.matches); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
  return v;
};

export function Experience({ g }: { g: Greeting }) {
  const info = getTemplate(g.template);
  const c = g.palette === 'default' ? info.colors : PALETTES[g.palette].colors;
  const t = (en: string, ar: string) => (g.lang === 'ar' ? ar : en);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const stop = useRef<() => void>(() => {});
  const fx = useRef<FxHandle>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const burst = (x?: number, y?: number) => fx.current?.burst(x, y);
  const Intro = INTROS[g.template];

  // Photos already shown inside the opening scene still appear in the album.
  const steps = ['intro', 'message', ...(g.extra ? ['extra'] : []), ...(g.photos.length ? ['photos'] : []), 'final'];
  const current = steps[Math.min(step, steps.length - 1)];
  const next = () => setStep(s => s + 1);

  useEffect(() => { scroller.current?.scrollTo(0, 0); if (current === 'final') burst(); }, [current]);
  useEffect(() => () => stop.current(), []);
  useEffect(() => { stop.current(); stop.current = () => {}; setStarted(false); setAudioError(false); }, [g.music]);

  const startMusic = () => {
    if (started || !g.music || muted) return;
    setStarted(true);
    stop.current = playMusic(g.music, () => setAudioError(true));
  };
  const toggle = () => {
    if (started && !muted) { stop.current(); setMuted(true); }
    else { setMuted(false); setStarted(true); setAudioError(false); stop.current(); stop.current = playMusic(g.music, () => setAudioError(true)); }
  };
  const restart = () => { setStep(0); setRun(r => r + 1); };

  const style = { '--bg1': c.bg1, '--bg2': c.bg2, '--on': c.on, '--paper': c.paper, '--ink': c.ink, '--accent': c.accent, '--accent-ink': c.accentInk } as React.CSSProperties;
  const font = g.font === 'default' ? info.font : g.font;
  const card = (children: React.ReactNode, label: string) => (
    <div className="stack">
      <article className={`card card-${g.template}`}>{children}</article>
      <button className="btn" data-go onClick={() => { burst(); next(); }}>{label}</button>
    </div>
  );

  return (
    <div data-experience data-step={current} className={`xp t-${g.template} font-${font} bg-${g.background} m-${g.motion}`} style={style}
      dir={g.lang === 'ar' ? 'rtl' : 'ltr'} lang={g.lang} onClickCapture={startMusic}>
      <Effects ref={fx} kind={g.decor === 'default' ? info.decor : g.decor} colors={[c.accent, c.on, '#ff8fab', '#7bdff2']} motion={g.motion} reduced={reduced} />
      <div className="xp-bar">
        {current === 'intro' ? <button className="chip" onClick={next}><LuSkipForward /> {t('Skip', 'تخطي')}</button>
          : <button className="chip" onClick={restart}><LuRotateCcw /> {t('Restart Experience', 'إعادة التجربة')}</button>}
        {g.music && <button className="chip" onClick={e => { e.stopPropagation(); toggle(); }} aria-label={t('Music on or off', 'تشغيل أو إيقاف الموسيقى')}>
          {started && !muted ? <LuVolume2 /> : <LuVolumeX />}</button>}
      </div>
      {audioError && <p className="audio-error" role="alert">{t('The music could not be played.', 'تعذر تشغيل الموسيقى.')}</p>}
      <div className="xp-scroll" ref={scroller}>
        <main className="xp-main" key={`${run}-${current}-${g.template}`} aria-live="polite">
          {current === 'intro' && <>
            {g.to && <p className="eyebrow">{t('For', 'إلى')} {g.to}</p>}
            <Intro g={g} t={t} burst={burst} done={next} reduced={reduced} />
          </>}
          {current === 'message' && card(<>
            {g.title && <h1>{g.title}</h1>}
            {g.to && <p className="dear">{t('Dear', 'إلى')} {g.to}{t(',', '،')}</p>}
            <p className="body">{g.message}</p>
            {g.from && <p className="sign">— {g.from}</p>}
          </>, steps[step + 1] === 'extra' ? t('There is something hidden…', 'هناك شيء مخفي…') : t('Continue', 'متابعة'))}
          {current === 'extra' && <Hidden text={g.extra} t={t} burst={burst} next={next} />}
          {current === 'photos' && <div className="stack">
            <h2>{t('Moments', 'لحظات')}</h2>
            <div className="gallery">{g.photos.map((p, i) => <Photo key={i} src={p} alt={`${t('Photo', 'صورة')} ${i + 1}`} fail={t('This photo could not load', 'تعذر تحميل هذه الصورة')} />)}</div>
            <button className="btn" data-go onClick={next}>{t('Continue', 'متابعة')}</button>
          </div>}
          {current === 'final' && <div className="stack">
            <p className="finale pop">{g.title || info.category[g.lang === 'ar' ? 1 : 0]}</p>
            {g.to && <p className="final-name">{g.to}</p>}
            <p className="lead">{g.from ? `${t('Made with love by', 'صُنعت بحب من')} ${g.from}` : t('Made with love, just for you', 'صُنعت بحب من أجلك')}</p>
            <button className="btn" onClick={restart}><LuRotateCcw /> {t('Replay', 'شاهدها مجدداً')}</button>
          </div>}
        </main>
      </div>
    </div>
  );
}

function Hidden({ text, t, burst, next }: { text: string; t: IntroProps['t']; burst: () => void; next: () => void }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="stack">
      {shown ? <><article className="card pop"><p className="body">{text}</p></article><button className="btn" data-go onClick={next}>{t('Continue', 'متابعة')}</button></>
        : <button className="mystery" data-go onClick={() => { setShown(true); burst(); }}><span>✦</span>{t('Tap to reveal the hidden message', 'انقر لكشف الرسالة المخفية')}</button>}
    </div>
  );
}

function Photo({ src, alt, fail }: { src: string; alt: string; fail: string }) {
  const [bad, setBad] = useState(false);
  return bad ? <p className="photo-fail">{fail}</p> : <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}
