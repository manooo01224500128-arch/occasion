import { useState } from 'react';
import { LuEye, LuSearch } from 'react-icons/lu';
import { newGreeting, TEMPLATES } from '../data/options';
import { useApp } from '../hooks/app';
import { PreviewModal, Thumb } from '../components/ui';
import type { Greeting } from '../types';

export default function Gallery() {
  const { t, settings, go } = useApp();
  const i = settings.uiLang === 'ar' ? 1 : 0;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [preview, setPreview] = useState<Greeting | null>(null);
  const q = query.trim().toLowerCase();
  const list = TEMPLATES.filter(x => (!category || x.id === category) && (!q || [...x.name, ...x.category, ...x.description].join(' ').toLowerCase().includes(q)));
  return (
    <section className="wrap py-10">
      <h1 className="display text-4xl">{t('Template gallery', 'معرض القوالب')}</h1>
      <label className="relative mt-6 block max-w-md">
        <LuSearch className="absolute start-4 top-1/2 -translate-y-1/2 opacity-50" />
        <input className="field" style={{ paddingInlineStart: 44 }} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t('Search templates', 'ابحث في القوالب')} aria-label={t('Search templates', 'ابحث في القوالب')} />
      </label>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={t('Categories', 'الفئات')}>
        {[['', t('All', 'الكل')], ...TEMPLATES.map(x => [x.id, x.category[i]])].map(([id, name]) =>
          <button key={id} className="pill" aria-pressed={category === id} onClick={() => setCategory(id)}>{name}</button>)}
      </div>
      {!list.length && <p className="py-16 text-center">{t('No templates match your search.', 'لا توجد قوالب مطابقة.')}</p>}
      <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(x => (
          <article key={x.id} className="template-card">
            <Thumb info={x} lang={settings.uiLang} />
            <p className="mt-3 text-xs font-bold text-[#9a2b4d]">{x.category[i]}</p>
            <h2 className="display text-2xl">{x.name[i]}</h2>
            <p className="mt-1 text-sm opacity-75">{x.description[i]}</p>
            <div className="mt-4 flex gap-2">
              <button className="primary flex-1" onClick={() => go(`create/${x.id}`)}>{t('Select Template', 'اختر القالب')}</button>
              <button className="secondary" onClick={() => setPreview({ ...newGreeting(x.id, settings.uiLang), to: t('Sam', 'سارة'), from: t('Me', 'أنا') })} aria-label={`${t('Preview', 'معاينة')} ${x.name[i]}`}><LuEye /></button>
            </div>
          </article>))}
      </div>
      {preview && <PreviewModal g={preview} close={() => setPreview(null)} />}
    </section>
  );
}
