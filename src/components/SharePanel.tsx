import { useState } from 'react';
import { LuCopy, LuDownload, LuMessageCircle, LuShare2, LuTriangleAlert } from 'react-icons/lu';
import { useApp } from '../hooks/app';
import { isHttpsUrl, shareLink } from '../services/share';
import { downloadJson } from '../services/storage';
import type { Greeting } from '../types';

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const a = document.createElement('textarea');
    a.value = text; document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove(); return ok;
  }
}

export function SharePanel({ g, onShared }: { g: Greeting; onShared: () => void }) {
  const { t, settings, toast } = useApp();
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const local = !settings.siteUrl && !isHttpsUrl(location.href.split('#')[0].slice(0, 900));
  const message = `${g.lang === 'ar' ? 'صنعت لك شيئاً مميزاً ❤️ افتح مفاجأتك هنا:' : 'I made something special for you ❤️ Open your surprise here:'} ${link}`;
  const generate = () => {
    setBusy(true);
    setTimeout(() => {
      try { setLink(shareLink(g, settings.siteUrl)); onShared(); toast(t('Your link is ready', 'رابطك جاهز')); }
      catch { toast(t('Could not create the link', 'تعذر إنشاء الرابط'), true); }
      setBusy(false);
    }, 150);
  };
  return (
    <div className="space-y-4">
      {local && <p className="warn"><LuTriangleAlert /> {t('This app is not published yet, so links made now only work on this device. Publish it first (see Help), or enter your website address in Settings.', 'لم يُنشر الموقع بعد، لذا لن تعمل الروابط إلا على هذا الجهاز. انشره أولاً (راجع المساعدة) أو أدخل عنوان موقعك في الإعدادات.')}</p>}
      <p className="note">{t('Anyone who has the link can open this greeting, so do not include private information. There is no central database: the whole greeting travels inside the link.', 'كل من يملك الرابط يستطيع فتح التهنئة، فلا تضع معلومات خاصة. لا توجد قاعدة بيانات: التهنئة كاملة داخل الرابط.')}</p>
      <button className="primary" onClick={generate} disabled={busy}>{busy ? <span className="spinner" /> : <LuShare2 />} {t('Generate share link', 'أنشئ رابط المشاركة')}</button>
      {link && <div className="space-y-3">
        <textarea className="field h-24 break-all text-xs" dir="ltr" readOnly value={link} aria-label={t('Share link', 'رابط المشاركة')} onFocus={e => e.target.select()} />
        <p className="text-sm">{t('Link length', 'طول الرابط')}: {link.length.toLocaleString()} {t('characters', 'حرفاً')}</p>
        {link.length > 8000 && <p className="warn"><LuTriangleAlert /> {t('This link is very long because of embedded photos. Some apps cut long links. Send it to yourself first, or use web image addresses instead.', 'الرابط طويل جداً بسبب الصور المضمنة وقد تقصه بعض التطبيقات. أرسله لنفسك أولاً أو استخدم روابط صور من الإنترنت.')}</p>}
        <div className="flex flex-wrap gap-2">
          <button className="primary" onClick={async () => (await copyText(link)) ? toast(t('Link copied', 'تم نسخ الرابط')) : toast(t('Copy failed. Select the link and copy it.', 'فشل النسخ. حدد الرابط وانسخه.'), true)}><LuCopy /> {t('Copy link', 'انسخ الرابط')}</button>
          <a className="secondary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(message)}`}><LuMessageCircle /> WhatsApp</a>
          {'share' in navigator && <button className="secondary" onClick={() => navigator.share({ text: message }).catch(() => {})}><LuShare2 /> {t('Share…', 'مشاركة…')}</button>}
          <a className="secondary" target="_blank" rel="noopener" href={'#/g/' + link.split('#/g/')[1]}>{t('Open as recipient', 'افتح كمستلم')}</a>
        </div>
      </div>}
      <button className="secondary" onClick={() => downloadJson(`occasion-${g.template}.json`, { app: 'occasion', version: 1, greetings: [g] })}><LuDownload /> {t('Download configuration', 'تنزيل الإعدادات')}</button>
    </div>
  );
}
