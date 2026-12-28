import { LuArrowRight, LuArrowLeft, LuLink, LuPencil, LuSparkles } from 'react-icons/lu';
import { TEMPLATES } from '../data/options';
import { useApp } from '../hooks/app';
import { Thumb } from '../components/ui';

export default function Home() {
  const { t, settings } = useApp();
  const Arrow = settings.uiLang === 'ar' ? LuArrowLeft : LuArrowRight;
  const steps = [
    [LuSparkles, t('Choose a moment', 'اختر المناسبة'), t('Twelve experiences, each with its own way of opening.', 'اثنتا عشرة تجربة، لكل منها طريقة فتح خاصة.')],
    [LuPencil, t('Make it theirs', 'اجعلها له'), t('Names, words, colours, photos and music.', 'الأسماء والكلمات والألوان والصور والموسيقى.')],
    [LuLink, t('Send one link', 'أرسل رابطاً واحداً'), t('They open it in any browser. No app, no account.', 'يفتحها في أي متصفح بلا تطبيق أو حساب.')],
  ] as const;
  return (
    <>
      <section className="wrap grid items-center gap-12 py-14 md:grid-cols-[1.15fr_1fr] md:py-24">
        <div>
          <h1 className="display text-5xl md:text-7xl">{t('A greeting they get to open.', 'تهنئة تُفتح لا تُقرأ فقط.')}</h1>
          <p className="mt-6 max-w-md text-lg opacity-80">{t('Occasion turns your words into a small interactive surprise: an envelope to unseal, a gift to unwrap, lanterns to light.', 'يحوّل Occasion كلماتك إلى مفاجأة تفاعلية: ظرف يُفتح، وهدية تُفك، وفوانيس تُضاء.')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="primary" href="#/create">{t('Create a greeting', 'أنشئ تهنئة')} <Arrow /></a>
            <a className="secondary" href="#/templates">{t('Browse templates', 'تصفح القوالب')}</a>
          </div>
        </div>
        <div className="hero-fan" aria-hidden="true">
          {[TEMPLATES[2], TEMPLATES[6], TEMPLATES[0]].map(i => <Thumb key={i.id} info={i} lang={settings.uiLang} />)}
        </div>
      </section>
      <section className="wrap grid gap-8 border-t border-black/10 py-14 md:grid-cols-3">
        {steps.map(([Icon, h, p], i) => <div key={i}><Icon className="mb-3 text-2xl text-[#9a2b4d]" /><h2 className="display text-2xl">{h}</h2><p className="mt-2 opacity-75">{p}</p></div>)}
      </section>
    </>
  );
}
