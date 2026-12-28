// Turns a greeting into a compact, URL-safe string and back again.
import { deflate, Inflate } from 'pako';
import type { Greeting } from '../types';
import { OPTIONS, PALETTES, TEMPLATES } from '../data/options';

export const LIMITS = { to: 60, from: 60, title: 100, message: 1500, extra: 600, url: 1000, photo: 30_000, embedded: 56_000, photos: 6, payload: 80_000, json: 200_000 };

export const isHttpsUrl = (s: string) => {
  if (s.length > LIMITS.url || /[\s"'<>\\]/.test(s)) return false;
  try { return new URL(s).protocol === 'https:'; } catch { return false; }
};
export const isEmbeddedImage = (s: string) => s.length <= LIMITS.photo && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(s);

/** Accepts untrusted data and returns a safe Greeting, or throws. */
export function validateGreeting(raw: unknown): Greeting {
  if (!raw || typeof raw !== 'object') throw new Error('not an object');
  const r = raw as Record<string, unknown>;
  const template = TEMPLATES.find(t => t.id === r.template)?.id;
  if (!template) throw new Error('unknown template');
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
  const pick = (v: unknown, list: readonly string[]) => (typeof v === 'string' && list.includes(v) ? v : list[0]);
  const ids = (k: keyof typeof OPTIONS) => OPTIONS[k].map(o => o[0] as string);
  let embedded = 0;
  const photos = (Array.isArray(r.photos) ? r.photos : []).filter((p): p is string => {
    if (typeof p !== 'string') return false;
    if (isHttpsUrl(p)) return true;
    if (!isEmbeddedImage(p) || embedded + p.length > LIMITS.embedded) return false;
    embedded += p.length; return true;
  }).slice(0, LIMITS.photos);
  const music = typeof r.music === 'string' && (/^tune:[123]$/.test(r.music) || isHttpsUrl(r.music)) ? r.music : '';
  return {
    template, lang: r.lang === 'ar' ? 'ar' : 'en',
    to: text(r.to, LIMITS.to), from: text(r.from, LIMITS.from), title: text(r.title, LIMITS.title),
    message: text(r.message, LIMITS.message), extra: text(r.extra, LIMITS.extra),
    palette: pick(r.palette, ['default', ...Object.keys(PALETTES)]),
    background: pick(r.background, ids('background')), font: pick(r.font, ids('font')),
    motion: pick(r.motion, ids('motion')), decor: pick(r.decor, ids('decor')),
    photos, music,
  };
}

// Field order is part of the link format (version "1"). Only ever add new fields at the end.
const FIELDS = ['template', 'lang', 'to', 'from', 'title', 'message', 'extra', 'palette', 'background', 'font', 'motion', 'decor', 'photos', 'music'] as const;

export function encodeGreeting(g: Greeting): string {
  const clean = validateGreeting(g);
  const bytes = deflate(new TextEncoder().encode(JSON.stringify(FIELDS.map(f => clean[f]))), { level: 9 });
  let bin = '';
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return '1' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeGreeting(payload: string): Greeting {
  if (!payload || payload.length > LIMITS.payload || !/^1[A-Za-z0-9_-]+$/.test(payload)) throw new Error('bad link');
  const bin = atob(payload.slice(1).replace(/-/g, '+').replace(/_/g, '/'));
  const inflator = new Inflate();
  const chunks: Uint8Array[] = [];
  let total = 0;
  inflator.onData = (c: Uint8Array) => {
    total += c.length;
    if (total > LIMITS.json) throw new Error('too large'); // protects against "zip bombs"
    chunks.push(c);
  };
  inflator.onEnd = () => {};
  const input = Uint8Array.from(bin, c => c.charCodeAt(0));
  // feed in small slices so the size guard runs early
  for (let i = 0; i < input.length; i += 1024) inflator.push(input.subarray(i, i + 1024), i + 1024 >= input.length);
  if (inflator.err || !total) throw new Error('corrupted');
  const all = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.length; }
  const arr = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(all));
  if (!Array.isArray(arr) || arr.length < FIELDS.length) throw new Error('incomplete');
  return validateGreeting(Object.fromEntries(FIELDS.map((f, i) => [f, arr[i]])));
}

export const shareLink = (g: Greeting, siteUrl: string) =>
  `${(siteUrl || location.href.split('#')[0]).replace(/#.*$/, '')}#/g/${encodeGreeting(g)}`;
