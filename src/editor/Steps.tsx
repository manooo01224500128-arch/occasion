import { useState } from 'react';
import { LuImagePlus, LuTrash2 } from 'react-icons/lu';
import { getTemplate, OPTIONS, PALETTES } from '../data/options';
import { useApp } from '../hooks/app';
import { compressImage } from '../services/media';
import { isHttpsUrl, LIMITS } from '../services/share';
import type { Greeting } from '../types';

type Props = { g: Greeting; set: (p: Partial<Greeting>) => void };

export function AppearanceStep({ g, set }: Props) {
  const { t, settings } = useApp();
  const i = settings.uiLang === 'ar' ? 1 : 0;
  const titles = { background: t('Background', 'الخلفية'), font: t('Typography', 'الخط'), motion: t('Animation style', 'نمط الحركة'), decor: t('Decorative elements', 'العناصر الزخرفية') };
  const palettes = [['default', { name: ['Template', 'القالب'], colors: getTemplate(g.template).colors }], ...Object.entries(PALETTES)] as const;
  return <>
    <h1 className="display text-3xl">{t('Set the mood', 'اضبط الأجواء')}</h1>
    <fieldset><legend className="label">{t('Color palette', 'لوحة الألوان')}</legend>
      <div className="flex flex-wrap gap-2">{palettes.map(([id, p]: any) =>
        <button key={id} className="pill" aria-pressed={g.palette === id} onClick={() => set({ palette: id })}>
          <span className="swatch" style={{ background: `linear-gradient(135deg,${p.colors.bg1} 50%,${p.colors.accent} 50%)` }} />{p.name[i]}</button>)}</div></fieldset>
    {(Object.keys(titles) as (keyof typeof titles)[]).map(key =>
      <fieldset key={key}><legend className="label">{titles[key]}</legend>
        <div className="flex flex-wrap gap-2">{OPTIONS[key].map(o =>
          <button key={o[0]} className="pill" aria-pressed={g[key] === o[0]} onClick={() => set({ [key]: o[0] })}>{o[i + 1]}</button>)}</div></fieldset>)}
  </>;
}

export function MediaStep({ g, set, localMusic, setLocalMusic }: Props & { localMusic: string; setLocalMusic: (s: string) => void }) {
  const { t, toast } = useApp();
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState('');
  const [music, setMusic] = useState(/^https/.test(g.music) ? g.music : '');
  const used = g.photos.filter(p => p.startsWith('data:')).reduce((n, p) => n + p.length, 0);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const photos = [...g.photos];
    let total = used;
    for (const f of Array.from(files)) {
      if (photos.length >= LIMITS.photos) { toast(t('You can add up to 6 photos', 'يمكنك إضافة 6 صور كحد أقصى'), true); break; }
      try {
        const data = await compressImage(f);
        if (total + data.length > LIMITS.embedded) { toast(t('Too large for the link. Use a web image address instead.', 'أكبر من أن يتسع له الرابط. استخدم رابط صورة.'), true); break; }
        total += data.length; photos.push(data); toast(t('Photo added', 'أضيفت الصورة'));
      } catch (e) {
        toast((e as Error).message === 'big' ? t('This file is too large (maximum 15 MB).', 'الملف كبير جداً (الحد 15 ميغابايت).') : t('This file is not a readable image.', 'هذا الملف ليس صورة قابلة للقراءة.'), true);
      }
    }
    set({ photos }); setBusy(false);
  };
  const addUrl = () => {
    if (!isHttpsUrl(url.trim())) return toast(t('Enter a full image address starting with https://', 'أدخل رابط صورة يبدأ بـ https://'), true);
    if (g.photos.length >= LIMITS.photos) return toast(t('You can add up to 6 photos', 'يمكنك إضافة 6 صور كحد أقصى'), true);
    set({ photos: [...g.photos, url.trim()] }); setUrl('');
  };
  return <>
    <h1 className="display text-3xl">{t('Photos and music', 'الصور والموسيقى')}</h1>
    <p className="note">{t('Uploaded photos are shrunk so they can travel inside the link. For sharp, large photos, paste a public web address instead.', 'تُصغّر الصور المرفوعة لتنتقل داخل الرابط. للصور الكبيرة الواضحة الصق رابطاً عاماً.')}</p>
    <label className="drop">
      {busy ? <span className="spinner" /> : <LuImagePlus className="text-2xl" />}
      <span>{busy ? t('Compressing…', 'جارٍ الضغط…') : t('Upload photos', 'ارفع الصور')}</span>
      <input type="file" accept="image/*" multiple className="sr-only" disabled={busy} onChange={e => { upload(e.target.files); e.target.value = ''; }} />
    </label>
    <p className="text-sm">{t('Link space used by photos', 'المساحة المستخدمة للصور')}: {Math.round((used / LIMITS.embedded) * 100)}%</p>
    <div className="flex gap-2">
      <input className="field" dir="ltr" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://…/photo.jpg" aria-label={t('Image web address', 'رابط الصورة')} />
      <button className="secondary" onClick={addUrl}>{t('Add', 'إضافة')}</button>
    </div>
    <div className="flex flex-wrap gap-3">{g.photos.map((p, k) =>
      <figure key={k} className="relative"><img src={p} alt={`${t('Photo', 'صورة')} ${k + 1}`} referrerPolicy="no-referrer" className="h-24 w-24 rounded-lg object-cover" />
        <button className="remove" onClick={() => set({ photos: g.photos.filter((_, j) => j !== k) })} aria-label={t('Remove photo', 'حذف الصورة')}><LuTrash2 /></button></figure>)}</div>

    <fieldset className="space-y-3 border-t border-black/10 pt-5"><legend className="label">{t('Music (starts after the first tap)', 'الموسيقى (تبدأ بعد أول لمسة)')}</legend>
      <div className="flex flex-wrap gap-2">{[['', t('None', 'بدون')], ['tune:1', t('Music box', 'صندوق موسيقى')], ['tune:2', t('Soft evening', 'مساء هادئ')], ['tune:3', t('Oriental', 'شرقي')]].map(([v, n]) =>
        <button key={v} className="pill" aria-pressed={g.music === v && !localMusic} onClick={() => { set({ music: v }); setLocalMusic(''); }}>{n}</button>)}</div>
      <div className="flex gap-2">
        <input className="field" dir="ltr" value={music} onChange={e => setMusic(e.target.value)} placeholder="https://…/song.mp3" aria-label={t('Music web address', 'رابط الموسيقى')} />
        <button className="secondary" onClick={() => { if (!isHttpsUrl(music.trim())) return toast(t('Enter a full audio address starting with https://', 'أدخل رابطاً صوتياً يبدأ بـ https://'), true); set({ music: music.trim() }); setLocalMusic(''); toast(t('Music address added', 'أضيف رابط الموسيقى')); }}>{t('Use', 'استخدم')}</button>
      </div>
      <label className="block text-sm"><span className="label">{t('Try a file from your device (preview only, the recipient will not hear it)', 'جرّب ملفاً من جهازك (للمعاينة فقط ولن يسمعه المستلم)')}</span>
        <input type="file" accept="audio/*" onChange={e => {
          const f = e.target.files?.[0];
          if (!f) return;
          if (f.size > 10 * 1024 * 1024) return toast(t('Audio file is over 10 MB', 'الملف الصوتي أكبر من 10 ميغابايت'), true);
          setLocalMusic(URL.createObjectURL(f)); toast(t('Open the preview to hear it', 'افتح المعاينة لسماعه'));
        }} /></label>
    </fieldset>
  </>;
}
