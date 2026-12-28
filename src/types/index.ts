export type Lang = 'en' | 'ar';
export type TemplateId =
  | 'birthday' | 'newyear' | 'valentine' | 'friendship' | 'graduation' | 'congrats'
  | 'eid' | 'ramadan' | 'anniversary' | 'thankyou' | 'apology' | 'custom';

export interface Greeting {
  template: TemplateId;
  lang: Lang;
  to: string;
  from: string;
  title: string;
  message: string;
  extra: string;
  palette: string;     // 'default' or a palette id
  background: string;  // 'default' | 'solid' | 'glow' | 'stripes' | 'dots'
  font: string;        // 'default' | 'classic' | 'modern' | 'playful'
  motion: string;      // 'lively' | 'gentle' | 'still'
  decor: string;       // 'default' | 'confetti' | 'hearts' | 'stars' | 'petals' | 'none'
  photos: string[];    // https URLs or small embedded data: images
  music: string;       // '' | 'tune:1' | 'tune:2' | 'tune:3' | https URL
}

export interface Draft {
  id: string;
  greeting: Greeting;
  created: number;
  updated: number;
  shared?: number;
}

export interface Settings { uiLang: Lang; siteUrl: string; }

export interface Colors { bg1: string; bg2: string; on: string; paper: string; ink: string; accent: string; accentInk: string; }

export interface TemplateInfo {
  id: TemplateId;
  category: [string, string];
  name: [string, string];
  description: [string, string];
  interaction: [string, string];
  sample: { title: [string, string]; message: [string, string]; extra: [string, string] };
  colors: Colors;
  font: 'classic' | 'modern' | 'playful';
  decor: 'confetti' | 'hearts' | 'stars' | 'petals' | 'none';
}
