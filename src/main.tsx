import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { LuGift, LuGlobe } from 'react-icons/lu';
import { AppContext, useHashRoute } from './hooks/app';
import { loadSettings, saveSettings } from './services/storage';
import Home from './pages/Home';
import Gallery from './pages/Gallery';
import Help from './pages/Help';
import Editor from './editor/Editor';
import Dashboard from './dashboard/Dashboard';
import Viewer from './greeting/Viewer';
import type { Settings } from './types';

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <main className="viewer-error"><h1>Something went wrong · حدث خطأ</h1><button className="primary" onClick={() => location.reload()}>Reload · إعادة التحميل</button></main> : this.props.children;
  }
}

function App() {
  const [route, param = ''] = useHashRoute();
  const [settings, set] = useState(loadSettings);
  const [note, setNote] = useState<{ text: string; bad?: boolean; n: number } | null>(null);
  const viewer = route === 'g';
  const t = (en: string, ar: string) => (settings.uiLang === 'ar' ? ar : en);
  const toast = useCallback((text: string, bad?: boolean) => setNote({ text, bad, n: Date.now() }), []);
  const setSettings = (s: Settings) => { set(s); if (!saveSettings(s)) toast('Storage is blocked in this browser', true); };
  useEffect(() => { if (!note) return; const id = setTimeout(() => setNote(null), 3500); return () => clearTimeout(id); }, [note]);
  useEffect(() => {
    if (viewer) { document.title = 'A greeting for you · تهنئة لك'; return; }
    document.title = 'Occasion';
    document.documentElement.lang = settings.uiLang;
    document.documentElement.dir = settings.uiLang === 'ar' ? 'rtl' : 'ltr';
  }, [viewer, settings.uiLang]);

  if (viewer) return <Viewer payload={param} />;
  const page = route === 'templates' ? <Gallery />
    : route === 'create' ? <Editor key={'c' + param} template={param} />
    : route === 'edit' ? <Editor key={'e' + param} draftId={param} />
    : route === 'dashboard' ? <Dashboard />
    : route === 'help' ? <Help /> : <Home />;
  const links = [['templates', t('Templates', 'القوالب')], ['create', t('Create', 'إنشاء')], ['dashboard', t('Dashboard', 'لوحتي')], ['help', t('Help', 'مساعدة')]];
  return (
    <AppContext.Provider value={{ settings, setSettings, t, toast, go: p => (location.hash = '#/' + p) }}>
      <header className="site-header">
        <a href="#/" className="brand"><LuGift /> Occasion</a>
        <button className="lang" onClick={() => setSettings({ ...settings, uiLang: settings.uiLang === 'ar' ? 'en' : 'ar' })}><LuGlobe /> {settings.uiLang === 'ar' ? 'English' : 'العربية'}</button>
        <nav aria-label={t('Main', 'الرئيسية')}>{links.map(([k, n]) => <a key={k} href={'#/' + k} aria-current={route === k ? 'page' : undefined}>{n}</a>)}</nav>
      </header>
      <main>{page}</main>
      {note && <div key={note.n} className={`toast ${note.bad ? 'bad' : ''}`} role={note.bad ? 'alert' : 'status'} popover="manual" ref={el => { if (el && !el.matches(':popover-open')) el.showPopover?.(); }}>{note.text}</div>}
    </AppContext.Provider>
  );
}

createRoot(document.getElementById('root')!).render(<Boundary><App /></Boundary>);
