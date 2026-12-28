import data from './templates.json';
import type { Colors, Greeting, Lang, TemplateId, TemplateInfo } from '../types';

export const TEMPLATES = data as unknown as TemplateInfo[];
export const getTemplate = (id: TemplateId) => TEMPLATES.find(t => t.id === id) ?? TEMPLATES[0];

export const PALETTES: Record<string, { name: [string, string]; colors: Colors }> = {
  rose: { name: ['Rose', 'وردي'], colors: { bg1: '#fbe3e8', bg2: '#f4bccb', on: '#4a1128', paper: '#fffafb', ink: '#4a1128', accent: '#a81d52', accentInk: '#ffffff' } },
  ocean: { name: ['Ocean', 'محيط'], colors: { bg1: '#052f4a', bg2: '#0b5c80', on: '#eefaff', paper: '#f4fbff', ink: '#06283d', accent: '#7fe0d4', accentInk: '#04302b' } },
  sunset: { name: ['Sunset', 'غروب'], colors: { bg1: '#4b1d52', bg2: '#a83b4e', on: '#fff3e6', paper: '#fff8f0', ink: '#3d1533', accent: '#ffc15e', accentInk: '#3a1d00' } },
  forest: { name: ['Forest', 'غابة'], colors: { bg1: '#10291c', bg2: '#2c5a3c', on: '#f2f7e8', paper: '#fbfdf4', ink: '#14301f', accent: '#e9c46a', accentInk: '#2b2000' } },
  noir: { name: ['Noir', 'ليلي'], colors: { bg1: '#0b0b0f', bg2: '#24242e', on: '#f5f1e8', paper: '#f5f1e8', ink: '#17171d', accent: '#d6b26e', accentInk: '#1d1400' } },
};

export const OPTIONS = {
  background: [['default', 'Template', 'القالب'], ['solid', 'Solid', 'لون واحد'], ['glow', 'Glow', 'توهج'], ['stripes', 'Stripes', 'خطوط'], ['dots', 'Dots', 'نقاط']],
  font: [['default', 'Template', 'القالب'], ['classic', 'Classic', 'كلاسيكي'], ['modern', 'Modern', 'عصري'], ['playful', 'Playful', 'مرح']],
  motion: [['lively', 'Lively', 'حيوي'], ['gentle', 'Gentle', 'هادئ'], ['still', 'Still', 'ساكن']],
  decor: [['default', 'Template', 'القالب'], ['confetti', 'Confetti', 'قصاصات'], ['hearts', 'Hearts', 'قلوب'], ['stars', 'Stars', 'نجوم'], ['petals', 'Petals', 'بتلات'], ['none', 'None', 'بدون']],
} as const;

export function newGreeting(template: TemplateId, lang: Lang): Greeting {
  const s = getTemplate(template).sample, i = lang === 'ar' ? 1 : 0;
  return {
    template, lang, to: '', from: '', title: s.title[i], message: s.message[i], extra: s.extra[i],
    palette: 'default', background: 'default', font: 'default', motion: 'lively', decor: 'default', photos: [], music: '',
  };
}
