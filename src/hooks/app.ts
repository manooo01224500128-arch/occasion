import { createContext, useContext, useEffect, useState } from 'react';
import type { Settings } from '../types';

export interface App {
  settings: Settings;
  setSettings: (s: Settings) => void;
  t: (en: string, ar: string) => string;
  toast: (message: string, bad?: boolean) => void;
  go: (path: string) => void;
}
export const AppContext = createContext<App>(null!);
export const useApp = () => useContext(AppContext);

/** Hash routing: works on GitHub Pages without any server setup. */
export function useHashRoute() {
  const [hash, set] = useState(location.hash);
  useEffect(() => {
    const f = () => { set(location.hash); window.scrollTo(0, 0); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return hash.replace(/^#\/?/, '').split('/');
}
