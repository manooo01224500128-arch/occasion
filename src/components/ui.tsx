import { useEffect, useRef } from 'react';
import { LuX } from 'react-icons/lu';
import { Experience } from '../greeting/Experience';
import { useApp } from '../hooks/app';
import type { Greeting, TemplateInfo } from '../types';

/** A pure-CSS miniature that hints at each template's art direction. */
export function Thumb({ info, lang }: { info: TemplateInfo; lang: 'en' | 'ar' }) {
  const c = info.colors;
  return (
    <div className={`thumb th-${info.id} font-${info.font}`} style={{ '--bg1': c.bg1, '--bg2': c.bg2, '--on': c.on, '--paper': c.paper, '--ink': c.ink, '--accent': c.accent } as React.CSSProperties} aria-hidden="true">
      <i /><i /><i />
      <b>{info.sample.title[lang === 'ar' ? 1 : 0]}</b>
    </div>
  );
}

export function PreviewModal({ g, close }: { g: Greeting; close: () => void }) {
  const { t } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="preview-modal" onClose={close} aria-label={t('Preview', 'معاينة')}>
      <button className="preview-close" onClick={close}><LuX /> {t('Close preview', 'إغلاق المعاينة')}</button>
      <div className="preview-stage"><Experience g={g} /></div>
    </dialog>
  );
}
