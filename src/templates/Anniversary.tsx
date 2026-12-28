import { useState } from 'react';
import type { IntroProps } from './common';

export default function Anniversary({ g, t, burst, done }: IntroProps) {
  const [page, setPage] = useState(0);
  const pages = [
    t('Once upon a time, two people met.', 'كان يا ما كان، التقى شخصان.'),
    t('There were ordinary days that turned out to be the best ones.', 'كانت هناك أيام عادية تبيّن أنها الأجمل.'),
    t('And the story is still being written…', 'والقصة ما زالت تُكتب…'),
  ];
  const next = () => { if (page === pages.length) { burst(); done(); } else setPage(page + 1); };
  return (
    <div className="stack">
      {page === 0 ? (
        <button className="cover pop" data-go onClick={next} aria-label={t('Open the book', 'افتح الكتاب')}>
          <small>{t('The story of', 'قصة')}</small>
          <strong>{g.from || t('Me', 'أنا')}<br />&amp;<br />{g.to || t('You', 'أنت')}</strong>
          <small>{t('Tap to open', 'انقر للفتح')}</small>
        </button>
      ) : <>
        <div key={page} className="page turn">
          {g.photos[page - 1] && <img src={g.photos[page - 1]} alt="" referrerPolicy="no-referrer" />}
          <p>{pages[page - 1]}</p><small>{page} / {pages.length}</small>
        </div>
        <button className="btn" data-go onClick={next}>{page === pages.length ? t('The last page', 'الصفحة الأخيرة') : t('Turn the page', 'اقلب الصفحة')}</button>
      </>}
    </div>
  );
}
