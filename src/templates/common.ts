// Shared contract for every template's opening interaction.
import type { Greeting } from '../types';

export interface IntroProps {
  g: Greeting;
  t: (en: string, ar: string) => string;
  burst: (x?: number, y?: number) => void;
  done: () => void;       // go to the message
  reduced: boolean;
}

export const centre = (e: { currentTarget: Element }) => {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const root = el.closest('[data-experience]')!.getBoundingClientRect();
  return [r.left + r.width / 2 - root.left, r.top + r.height / 2 - root.top] as const;
};
