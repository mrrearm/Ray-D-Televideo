import type { TeletextTheme } from '../types/televideo';

export interface ThemeMeta {
  id: TeletextTheme;
  label: string;
  bg: string;
  accent: string;
  isLight: boolean;
}

export const THEME_LIST: ThemeMeta[] = [
  { id: 'notte', label: 'Notte', bg: '#0b0d10', accent: '#f5c518', isLight: false },
  { id: 'carta', label: 'Carta', bg: '#f6f5f0', accent: '#c83e2b', isLight: true },
  { id: 'classico', label: 'Classico', bg: '#040812', accent: '#ffe14d', isLight: false },
  { id: 'smeraldo', label: 'Smeraldo', bg: '#071411', accent: '#34d399', isLight: false },
  { id: 'ambra', label: 'Ambra CRT', bg: '#120d06', accent: '#ffae33', isLight: false },
  { id: 'bordeaux', label: 'Bordeaux', bg: '#16090e', accent: '#f4b860', isLight: false },
  { id: 'oceano', label: 'Oceano', bg: '#06101a', accent: '#38bdf8', isLight: false },
  { id: 'lavanda', label: 'Lavanda', bg: '#120d1b', accent: '#c084fc', isLight: false },
  { id: 'seppia', label: 'Seppia', bg: '#f3eadb', accent: '#8c4a1c', isLight: true },
  { id: 'grafite', label: 'Grafite', bg: '#14171c', accent: '#fb7185', isLight: false },
];

export const THEME_META_COLORS: Record<TeletextTheme, string> = THEME_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item.bg;
    return acc;
  },
  {} as Record<TeletextTheme, string>
);

export const THEME_LABELS: Record<TeletextTheme, string> = THEME_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<TeletextTheme, string>
);
