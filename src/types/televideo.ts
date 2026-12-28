export type TeletextTheme =
  | 'notte'
  | 'carta'
  | 'classico'
  | 'smeraldo'
  | 'ambra'
  | 'bordeaux'
  | 'oceano'
  | 'lavanda'
  | 'seppia'
  | 'grafite';
export type FontScale = 'normale' | 'grande';
export type AccentKey = 'amber' | 'red' | 'green' | 'blue' | 'cyan' | 'neutral';

export interface FastextShortcut {
  color: 'red' | 'green' | 'yellow' | 'blue';
  label: string;
  page: number;
}

export interface IndexEntry {
  page: number;
  label: string;
  detail?: string;
  accent?: AccentKey;
}

export interface WeatherCityRow {
  city: string;
  area: 'Nord' | 'Centro' | 'Sud';
  min: number;
  max: number;
  current: number;
  condition: string;
  code: number;
  windKmh: number;
  rainProb: number;
}

export interface CurrencyRow {
  pair: string;
  name: string;
  rate: string;
  base: string;
  date: string;
}

export interface NewsItemBlock {
  time?: string;
  title: string;
  summary: string;
  source?: string;
  link?: string;
  targetPage?: number;
}

export interface TableRowData {
  col1: string;
  col2: string;
  col3: string;
  highlight?: boolean;
}

export type TeletextBlock =
  | { type: 'kicker'; text: string }
  | { type: 'headline'; text: string; size?: 'lg' | 'md' }
  | { type: 'lead'; text: string }
  | { type: 'paragraph'; text: string; linkPage?: number }
  | { type: 'divider' }
  | { type: 'index'; title?: string; items: IndexEntry[] }
  | { type: 'news-list'; items: NewsItemBlock[] }
  | { type: 'weather-table'; updatedAt: string; cities: WeatherCityRow[] }
  | { type: 'currency-table'; date: string; rates: CurrencyRow[] }
  | { type: 'data-table'; headers: [string, string, string]; rows: TableRowData[] }
  | { type: 'note'; label: string; text: string; linkPage?: number };

export interface TeletextSubpage {
  number: number;
  total: number;
  heading?: string;
  blocks: TeletextBlock[];
}

export interface TeletextPage {
  number: number;
  title: string;
  category: string;
  accent: AccentKey;
  updatedAt: string;
  source: string;
  isLive: boolean;
  subpages: TeletextSubpage[];
  shortcuts: FastextShortcut[];
  prevPage?: number;
  nextPage?: number;
}

export interface TelevideoPayload {
  fetchedAt: string;
  editionLabel: string;
  liveSources: string[];
  signature?: string;
  pages: TeletextPage[];
}

export interface AppPreferences {
  theme: TeletextTheme;
  fontScale: FontScale;
  scanlines: boolean;
  autoRotate: boolean;
  autoSync: boolean;
}
