// Drafts and settings live in this browser only (LocalStorage).
import type { Draft, Settings } from '../types';
import { validateGreeting } from './share';

const DRAFTS = 'occasion.drafts.v1', SETTINGS = 'occasion.settings.v1';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
function write(key: string, value: unknown): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export function loadDrafts(): Draft[] {
  const list = read(DRAFTS);
  if (!Array.isArray(list)) return [];
  return list.flatMap((d: any) => {
    try { return [{ id: String(d.id), greeting: validateGreeting(d.greeting), created: Number(d.created) || 0, updated: Number(d.updated) || 0, shared: Number(d.shared) || undefined }]; }
    catch { return []; }
  }).sort((a, b) => b.updated - a.updated);
}
export const getDraft = (id: string) => loadDrafts().find(d => d.id === id);
export const saveDraft = (d: Draft) => write(DRAFTS, [d, ...loadDrafts().filter(x => x.id !== d.id)]);
export const deleteDraft = (id: string) => write(DRAFTS, loadDrafts().filter(x => x.id !== id));

export function loadSettings(): Settings {
  const s = (read(SETTINGS) || {}) as Partial<Settings>;
  return { uiLang: s.uiLang === 'ar' ? 'ar' : 'en', siteUrl: typeof s.siteUrl === 'string' ? s.siteUrl : '' };
}
export const saveSettings = (s: Settings) => write(SETTINGS, s);

export function downloadJson(name: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
