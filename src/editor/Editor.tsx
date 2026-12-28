import { useEffect, useRef, useState } from 'react';
import { LuEye, LuSave } from 'react-icons/lu';
import { newGreeting, TEMPLATES } from '../data/options';
import { useApp } from '../hooks/app';
import { getDraft, saveDraft, uid } from '../services/storage';
import { LIMITS } from '../services/share';
import { PreviewModal, Thumb } from '../components/ui';
import { SharePanel } from '../components/SharePanel';
import { Experience } from '../greeting/Experience';
import { AppearanceStep, MediaStep } from './Steps';
import type { Draft, TemplateId } from '../types';

export default function Editor({ draftId, template }: { draftId?: string; template?: string }) {
  const { t, settings, toast } = useApp();
  const i = settings.uiLang === 'ar' ? 1 : 0;
  const [draft, setDraft] = useState<Draft>(() => {
    const found = draftId ? getDraft(draftId) : undefined;
    const id = TEMPLATES.find(x => x.id === template)?.id ?? 'birthday';
    return found ?? { id: uid(), greeting: newGreeting(id, settings.uiLang), created: Date.now(), updated: Date.now() };
  });
  const [step, setStep] = useState(draftId || template ? 1 : 0);
  const [preview, setPreview] = useState(false);
  const [localMusic, setLocalMusic] = useState('');
  const [tried, setTried] = useState(false);
  const g = draft.greeting;
  const dirty = useRef(false);
  const latest = useRef(draft);
  latest.current = draft;
  const missing = !g.to.trim() || !g.message.trim();

  const set = (patch: Partial<typeof g>) => { dirty.current = true; setDraft(d => ({ ...d, updated: Date.now(), greeting: { ...d.greeting, ...patch } })); };
  const persist = (d: Draft) => {
    const ok = saveDraft(d);
    if (!ok) toast(t('Could not save: browser storage is full or blocked. Delete old drafts or remove photos.', 'تعذر الحفظ: التخزين ممتلئ أو محظور.'), true);
    return ok;
  };
  // Autosave on every change, so nothing is lost when leaving the page.
  useEffect(() => { if (dirty.current) persist(draft); }, [draft]);

  const chooseTemplate = (id: TemplateId) => {
    const before = newGreeting(g.template, g.lang), after = newGreeting(id, g.lang);
    // keep the person's own words; replace only untouched sample text
    set({ template: id, title: g.title === before.title ? after.title : g.title, message: g.message === before.message ? after.message : g.message, extra: g.extra === before.extra ? after.extra : g.extra });
    setStep(1);
  };
  const chooseLang = (lang: 'en' | 'ar') => {
    const before = newGreeting(g.template, g.lang), after = newGreeting(g.template, lang);
    set({ lang, title: g.title === before.title ? after.title : g.title, message: g.message === before.message ? after.message : g.message, extra: g.extra === before.extra ? after.extra : g.extra });
  };
  const goTo = (n: number) => {
    if (n > 1 && missing) { setTried(true); setStep(1); toast(t('Add the recipient name and a message first', 'أضف اسم المستلم والرسالة أولاً'), true); return; }
    setStep(n);
  };
  const names = [t('Occasion', 'المناسبة'), t('Words', 'الكلمات'), t('Look', 'المظهر'), t('Media', 'الوسائط'), t('Preview', 'المعاينة'), t('Share', 'المشاركة')];
  const shownGreeting = localMusic ? { ...g, music: localMusic } : g;

  const input = (key: 'to' | 'from' | 'title' | 'message' | 'extra', label: string, rows = 1, required = false) => {
    const bad = required && tried && !g[key].trim();
    const props = { className: 'field', value: g[key], maxLength: LIMITS[key], dir: 'auto' as const, 'aria-invalid': bad, name: key, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ [key]: e.target.value }) };
    return (
      <label className="block">
        <span className="label">{label}{required && ' *'}</span>
        {rows > 1 ? <textarea rows={rows} {...props} /> : <input {...props} />}
        {bad && <span className="error">{t('This field is required', 'هذا الحقل مطلوب')}</span>}
      </label>
    );
  };

  return (
    <section className="wrap grid gap-10 py-8 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0">
        <ol className="flex gap-1 overflow-x-auto pb-2">
          {names.map((n, k) => <li key={k}><button className="pill" aria-current={step === k ? 'step' : undefined} aria-pressed={step === k} onClick={() => goTo(k)}>{k + 1}. {n}</button></li>)}
        </ol>
        <div className="mt-6 space-y-5">
          {step === 0 && <>
            <h1 className="display text-3xl">{t('Choose the occasion', 'اختر المناسبة')}</h1>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {TEMPLATES.map(x => <button key={x.id} className={`choice ${g.template === x.id ? 'on' : ''}`} onClick={() => chooseTemplate(x.id)}>
                <Thumb info={x} lang={settings.uiLang} /><span>{x.category[i]}</span></button>)}
            </div>
          </>}
          {step === 1 && <>
            <h1 className="display text-3xl">{t('Who is it for?', 'لمن هذه التهنئة؟')}</h1>
            <fieldset><legend className="label">{t('Greeting language', 'لغة التهنئة')}</legend>
              <div className="flex gap-2">{(['en', 'ar'] as const).map(l => <button key={l} className="pill" aria-pressed={g.lang === l} onClick={() => chooseLang(l)}>{l === 'en' ? 'English' : 'العربية'}</button>)}</div></fieldset>
            <div className="grid gap-4 sm:grid-cols-2">{input('to', t('Recipient name', 'اسم المستلم'), 1, true)}{input('from', t('Sender name', 'اسم المرسل'))}</div>
            {input('title', t('Short title (optional)', 'عنوان قصير (اختياري)'))}
            {input('message', t('Main greeting message', 'رسالة التهنئة'), 5, true)}
            {input('extra', t('Hidden extra message (optional)', 'رسالة مخفية إضافية (اختيارية)'), 3)}
          </>}
          {step === 2 && <AppearanceStep g={g} set={set} />}
          {step === 3 && <MediaStep g={g} set={set} localMusic={localMusic} setLocalMusic={setLocalMusic} />}
          {step === 4 && <>
            <h1 className="display text-3xl">{t('Try it as they will', 'جرّبها كما سيراها')}</h1>
            <button className="primary" onClick={() => setPreview(true)}><LuEye /> {t('Open full-screen preview', 'افتح المعاينة بملء الشاشة')}</button>
          </>}
          {step === 5 && <>
            <h1 className="display text-3xl">{t('Share it', 'شاركها')}</h1>
            {localMusic && <p className="warn">{t('The music file you chose is for preview only and is not in the link. Use a built-in tune or a web address instead.', 'ملف الموسيقى للمعاينة فقط ولن يصل مع الرابط. استخدم لحناً مدمجاً أو رابطاً.')}</p>}
            <button className="secondary" onClick={() => setPreview(true)}><LuEye /> {t('Preview before sharing', 'عاين قبل المشاركة')}</button>
            <SharePanel key={JSON.stringify(g)} g={g} onShared={() => {
              const d = { ...latest.current, shared: Date.now() }; latest.current = d; dirty.current = true; persist(d);
              // keep the draft in state without re-creating the share panel
              setDraft(d);
            }} />
          </>}
        </div>
        <div className="mt-8 flex flex-wrap gap-2 border-t border-black/10 pt-5">
          {step > 0 && <button className="secondary" onClick={() => setStep(step - 1)}>{t('Back', 'رجوع')}</button>}
          {step < 5 && <button className="primary" data-next onClick={() => goTo(step + 1)}>{t('Next', 'التالي')}</button>}
          <button className="secondary" onClick={() => persist(draft) && toast(t('Draft saved', 'تم حفظ المسودة'))}><LuSave /> {t('Save draft', 'حفظ المسودة')}</button>
          <button className="secondary" onClick={() => setPreview(true)}><LuEye /> {t('Live preview', 'معاينة حية')}</button>
        </div>
      </div>
      <aside className="hidden lg:block">
        <p className="label">{t('Live preview', 'معاينة حية')}</p>
        <div className="phone">{!preview && <Experience g={shownGreeting} />}</div>
      </aside>
      {preview && <PreviewModal g={shownGreeting} close={() => setPreview(false)} />}
    </section>
  );
}
