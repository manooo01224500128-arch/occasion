import { useState } from 'react';
import { useApp } from '../hooks/app';
import { isHttpsUrl } from '../services/share';

export default function Help() {
  const { t, settings, setSettings, toast } = useApp();
  const [url, setUrl] = useState(settings.siteUrl);
  const save = () => {
    const v = url.trim();
    if (v && !isHttpsUrl(v)) return toast(t('The address must start with https://', 'يجب أن يبدأ العنوان بـ https://'), true);
    setSettings({ ...settings, siteUrl: v }); toast(t('Settings saved', 'تم حفظ الإعدادات'));
  };
  const Guide = ({ title, items }: { title: string; items: string[] }) => <div><h2 className="display text-2xl">{title}</h2><ol className="mt-3 list-decimal space-y-2 ps-5">{items.map(x => <li key={x}>{x}</li>)}</ol></div>;
  return (
    <section className="wrap max-w-3xl space-y-10 py-10">
      <h1 className="display text-4xl">{t('Settings and help', 'الإعدادات والمساعدة')}</h1>
      <div className="space-y-3">
        <label className="block"><span className="label">{t('Published website address (optional)', 'عنوان الموقع المنشور (اختياري)')}</span>
          <input className="field" dir="ltr" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://yourname.github.io/occasion/" /></label>
        <p className="text-sm opacity-70">{t('Leave empty when you use the published site. Fill it in only if you make links from a copy on your own device.', 'اتركه فارغاً عند استخدام الموقع المنشور. املأه فقط إذا أنشأت الروابط من نسخة على جهازك.')}</p>
        <button className="primary" onClick={save}>{t('Save', 'حفظ')}</button>
      </div>
      <Guide title={t('Make your first greeting', 'أنشئ أول تهنئة')} items={[
        t('Press Create a greeting and choose a design.', 'اضغط "أنشئ تهنئة" واختر تصميماً.'),
        t('Type the names and your message. Fields marked * are required.', 'اكتب الأسماء ورسالتك. الحقول المميزة بـ * مطلوبة.'),
        t('Choose colours, photos and music if you like.', 'اختر الألوان والصور والموسيقى إن شئت.'),
        t('Preview it, then press Generate share link and send it.', 'عاينها ثم اضغط "أنشئ رابط المشاركة" وأرسله.')]} />
      <Guide title={t('Publish on GitHub Pages (free)', 'النشر على GitHub Pages مجاناً')} items={[
        t('Create a free account at github.com and confirm your email.', 'أنشئ حساباً مجانياً في github.com وأكد بريدك.'),
        t('Press + then New repository. Name it occasion, choose Public, press Create repository.', 'اضغط + ثم New repository، سمّه occasion واختر Public ثم Create repository.'),
        t('Press "uploading an existing file", choose your index.html, then press Commit changes.', 'اضغط "uploading an existing file" واختر ملف index.html ثم Commit changes.'),
        t('Open Settings, then Pages. Under Branch choose main and /(root), then Save.', 'افتح Settings ثم Pages، واختر main و /(root) ثم Save.'),
        t('Wait a few minutes and reload. Your address appears at the top of the Pages screen.', 'انتظر بضع دقائق ثم حدّث الصفحة. سيظهر عنوانك أعلى الصفحة.'),
        t('To update later: Add file, Upload files, choose the new index.html, Commit changes.', 'للتحديث: Add file ثم Upload files واختر index.html الجديد ثم Commit changes.')]} />
      <div className="note space-y-2">
        <p>{t('Privacy: no accounts, analytics or database. Your drafts stay in this browser. A share link contains its greeting, so anyone with the link can read it, and it cannot be recalled or edited after sending.', 'الخصوصية: لا حسابات ولا تحليلات ولا قاعدة بيانات. مسوداتك تبقى في متصفحك. رابط المشاركة يحتوي التهنئة، فيقرؤها كل من يملكه، ولا يمكن سحبه أو تعديله بعد إرساله.')}</p>
        <p>{t('There is no password on the dashboard. A password in a static website cannot truly protect anything. Visitors to your site see only their own empty dashboard, not your drafts. Anyone using your unlocked device and browser can see them.', 'لا توجد كلمة مرور للوحة التحكم، فكلمة المرور في موقع ثابت لا تحمي فعلياً. زوار موقعك يرون لوحة فارغة خاصة بهم لا مسوداتك. لكن من يستخدم جهازك ومتصفحك يستطيع رؤيتها.')}</p>
        <p>{t('Fonts are loaded from Google Fonts, which receives the visitor’s IP address. Web photos and music are loaded from the servers that host them.', 'تُحمّل الخطوط من Google Fonts التي تستقبل عنوان IP للزائر. وتُحمّل صور وموسيقى الروابط من خوادمها.')}</p>
      </div>
    </section>
  );
}
