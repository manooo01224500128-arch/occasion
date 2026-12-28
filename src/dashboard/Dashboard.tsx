import { useState } from 'react';
import { LuCopy, LuDownload, LuEye, LuFiles, LuPencil, LuPlus, LuTrash2, LuUpload } from 'react-icons/lu';
import { getTemplate } from '../data/options';
import { useApp } from '../hooks/app';
import { deleteDraft, downloadJson, loadDrafts, saveDraft, uid } from '../services/storage';
import { LIMITS, shareLink, validateGreeting } from '../services/share';
import { PreviewModal, Thumb } from '../components/ui';
import { copyText } from '../components/SharePanel';
import type { Draft, Greeting } from '../types';

export default function Dashboard() {
  const { t, settings, toast, go } = useApp();
  const i = settings.uiLang === 'ar' ? 1 : 0;
  const [drafts, setDrafts] = useState(loadDrafts);
  const [preview, setPreview] = useState<Greeting | null>(null);
  const [confirmId, setConfirm] = useState('');
  const refresh = () => setDrafts(loadDrafts());
  const full = () => toast(t('Browser storage is full or blocked', 'التخزين ممتلئ أو محظور'), true);
  const shared = drafts.filter(d => d.shared);

  const copy = async (d: Draft) => {
    if (!d.greeting.to.trim() || !d.greeting.message.trim()) return toast(t('Edit it first: the name or message is empty', 'عدّلها أولاً: الاسم أو الرسالة فارغة'), true);
    const ok = await copyText(shareLink(d.greeting, settings.siteUrl));
    if (!ok) return toast(t('Copy failed', 'فشل النسخ'), true);
    saveDraft({ ...d, shared: Date.now() }); refresh(); toast(t('Link copied', 'تم نسخ الرابط'));
  };
  const duplicate = (d: Draft) => {
    if (!saveDraft({ id: uid(), greeting: { ...d.greeting }, created: Date.now(), updated: Date.now() })) return full();
    refresh(); toast(t('Duplicated', 'تم النسخ'));
  };
  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('big');
      const data = JSON.parse(await file.text());
      if (data?.app !== 'occasion' || !Array.isArray(data.greetings) || !data.greetings.length) throw new Error('format');
      const list = data.greetings.slice(0, 100).map((g: unknown) => validateGreeting(g)); // all or nothing
      let n = 0;
      for (const greeting of list) if (saveDraft({ id: uid(), greeting, created: Date.now(), updated: Date.now() })) n++;
      refresh();
      if (n < list.length) full(); else toast(`${t('Imported', 'تم استيراد')}: ${n}`);
    } catch { toast(t('This is not a valid Occasion file (maximum 2 MB).', 'هذا ليس ملف Occasion صالحاً.'), true); }
  };

  const row = (d: Draft) => {
    const g = d.greeting, info = getTemplate(g.template);
    return (
      <li key={d.id} className="row">
        <div className="w-20 shrink-0"><Thumb info={info} lang={g.lang} /></div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold">{g.to || t('No name yet', 'بلا اسم')}</h3>
          <p className="truncate text-sm opacity-70">{info.category[i]} · {new Date(d.updated).toLocaleDateString(settings.uiLang === 'ar' ? 'ar-EG' : 'en-GB')}{d.shared ? ` · ${t('shared', 'تمت مشاركتها')}` : ''}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            <button className="mini" onClick={() => copy(d)}><LuCopy />{t('Copy link', 'نسخ الرابط')}</button>
            <button className="mini" onClick={() => setPreview(g)}><LuEye />{t('Preview', 'معاينة')}</button>
            <button className="mini" onClick={() => go(`edit/${d.id}`)}><LuPencil />{t('Edit', 'تعديل')}</button>
            <button className="mini" onClick={() => duplicate(d)}><LuFiles />{t('Duplicate', 'تكرار')}</button>
            <button className="mini" onClick={() => downloadJson(`occasion-${g.template}.json`, { app: 'occasion', version: 1, greetings: [g] })}><LuDownload />{t('Export', 'تصدير')}</button>
            {confirmId === d.id
              ? <><button className="mini danger" onClick={() => { deleteDraft(d.id); refresh(); toast(t('Deleted', 'تم الحذف')); }}><LuTrash2 />{t('Yes, delete', 'نعم، احذف')}</button><button className="mini" onClick={() => setConfirm('')}>{t('Cancel', 'إلغاء')}</button></>
              : <button className="mini" onClick={() => setConfirm(d.id)}><LuTrash2 />{t('Delete', 'حذف')}</button>}
          </div>
        </div>
      </li>
    );
  };

  return (
    <section className="wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-4xl">{t('Your dashboard', 'لوحة التحكم')}</h1>
        <a className="primary" href="#/create"><LuPlus /> {t('Create New Greeting', 'تهنئة جديدة')}</a>
      </div>
      <dl className="mt-8 grid grid-cols-3 gap-3">
        {[[t('Greetings', 'التهاني'), drafts.length], [t('Shared', 'المشاركة'), shared.length], [t('Drafts', 'المسودات'), drafts.length - shared.length]].map(([k, v]) =>
          <div key={String(k)} className="stat"><dt>{k}</dt><dd className="display">{v}</dd></div>)}
      </dl>
      <div className="mt-6 flex flex-wrap gap-2">
        <a className="secondary" href="#/templates">{t('Template library', 'مكتبة القوالب')}</a>
        <label className="secondary cursor-pointer"><LuUpload /> {t('Import', 'استيراد')}<input type="file" accept=".json,application/json" className="sr-only" onChange={e => { importFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
        {drafts.length > 0 && <button className="secondary" onClick={() => downloadJson('occasion-backup.json', { app: 'occasion', version: 1, greetings: drafts.map(d => d.greeting) })}><LuDownload /> {t('Back up all', 'نسخ احتياطي للكل')}</button>}
      </div>
      <p className="note mt-6">{t('Greetings are saved in this browser only. They do not sync to your other devices, and clearing browser data erases them. Use "Back up all" regularly.', 'تُحفظ التهاني في هذا المتصفح فقط ولا تتزامن مع أجهزتك الأخرى، ومسح بيانات المتصفح يحذفها. استخدم النسخ الاحتياطي بانتظام.')}</p>
      {!drafts.length ? <div className="py-16 text-center"><p className="display text-2xl">{t('Nothing here yet', 'لا يوجد شيء بعد')}</p><p className="mt-2 opacity-70">{t('Press "Create New Greeting", pick a design, type a name, then share the link.', 'اضغط "تهنئة جديدة"، اختر تصميماً، اكتب اسماً، ثم شارك الرابط.')}</p></div> : <>
        {shared.length > 0 && <><h2 className="display mt-10 text-2xl">{t('Recently shared', 'شوركت مؤخراً')}</h2><ul className="mt-3 grid gap-3 lg:grid-cols-2">{shared.slice(0, 4).map(row)}</ul></>}
        <h2 className="display mt-10 text-2xl">{t('Saved greetings and drafts', 'التهاني والمسودات المحفوظة')}</h2>
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">{drafts.map(row)}</ul>
      </>}
      {preview && <PreviewModal g={preview} close={() => setPreview(null)} />}
    </section>
  );
}
