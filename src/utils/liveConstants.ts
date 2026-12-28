import type { FastextShortcut } from '../types/televideo';

export interface RssFeedDef {
  key: string;
  pageNumber: number;
  title: string;
  category: string;
  accent: 'amber' | 'red' | 'green' | 'blue' | 'cyan' | 'neutral';
  kicker: string;
  url: string;
  source: string;
  limit?: number;
  perPage?: number;
}

export interface SoccerLeagueDef {
  slug: string;
  pageNumber: number;
  title: string;
  kicker: string;
  headline: string;
  accent: 'green' | 'blue' | 'amber' | 'red';
  note: string;
  chunkSize: number;
  limit: number;
}

export interface RaiChannelDef {
  slug: string;
  channelKey: string;
  pageNumber: number;
  title: string;
  accent: 'amber' | 'red' | 'green' | 'blue' | 'cyan' | 'neutral';
}

export interface MediasetChannelDef {
  callSign: string;
  pageNumber: number;
  title: string;
  accent: 'amber' | 'red' | 'green' | 'blue' | 'cyan' | 'neutral';
}

export interface SeaPointDef {
  sea: string;
  lat: number;
  lon: number;
}

export const DEFAULT_SHORTCUTS: FastextShortcut[] = [
  { color: 'red', label: "Ultim'Ora", page: 101 },
  { color: 'green', label: 'Sport', page: 200 },
  { color: 'yellow', label: 'Meteo', page: 700 },
  { color: 'blue', label: 'Borsa', page: 300 },
];

export const SPORT_SHORTCUTS: FastextShortcut[] = [
  { color: 'red', label: 'Calcio', page: 201 },
  { color: 'green', label: 'Classifica', page: 203 },
  { color: 'yellow', label: 'Coppe', page: 206 },
  { color: 'blue', label: 'Altri', page: 260 },
];

export const TV_SHORTCUTS: FastextShortcut[] = [
  { color: 'red', label: 'Rai 1', page: 501 },
  { color: 'green', label: 'Canale 5', page: 505 },
  { color: 'yellow', label: 'In onda', page: 515 },
  { color: 'blue', label: 'Oroscopo', page: 576 },
];

export const REGION_SHORTCUTS: FastextShortcut[] = [
  { color: 'red', label: 'Regioni', page: 320 },
  { color: 'green', label: 'Italia', page: 140 },
  { color: 'yellow', label: 'Meteo', page: 700 },
  { color: 'blue', label: 'Indice A-Z', page: 799 },
];

export const METEO_SHORTCUTS: FastextShortcut[] = [
  { color: 'red', label: 'Nord', page: 701 },
  { color: 'green', label: 'Centro', page: 702 },
  { color: 'yellow', label: 'Sud', page: 703 },
  { color: 'blue', label: 'Mari', page: 706 },
];

export const OROSCOPO_RSS_URL = 'https://www.ilmessaggero.it/rss/oroscopo.xml';

export const CORE_RSS_FEEDS: RssFeedDef[] = [
  { key: 'top', pageNumber: 101, title: "Ultim'Ora", category: 'Flash', accent: 'red', kicker: "Ultim'Ora · Flash in diretta", url: 'https://www.ansa.it/sito/notizie/topnews/topnews_rss.xml', source: 'ANSA', limit: 10, perPage: 4 },
  { key: 'raiTop', pageNumber: 102, title: '24 Ore', category: 'Brevi', accent: 'amber', kicker: 'Notizie 24 Ore', url: 'https://www.rainews.it/rss/tutti', source: 'RaiNews', limit: 8, perPage: 4 },
  { key: 'politica', pageNumber: 120, title: 'Politica', category: 'Italia', accent: 'neutral', kicker: 'Politica Italiana', url: 'https://www.ansa.it/sito/notizie/politica/politica_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'economia', pageNumber: 130, title: 'Economia', category: 'Economia', accent: 'blue', kicker: 'Economia e Lavoro', url: 'https://www.ansa.it/sito/notizie/economia/economia_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'cronaca', pageNumber: 140, title: "Dall'Italia", category: 'Cronaca', accent: 'red', kicker: "Dall'Italia · Cronaca", url: 'https://www.ansa.it/sito/notizie/cronaca/cronaca_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'esteri', pageNumber: 150, title: 'Dal Mondo', category: 'Esteri', accent: 'blue', kicker: 'Dal Mondo · Esteri', url: 'https://www.ansa.it/sito/notizie/mondo/mondo_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'europa', pageNumber: 155, title: 'Unione Europea', category: 'Europa', accent: 'blue', kicker: 'Istituzioni & Europa', url: 'https://www.ansa.it/europa/notizie/rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'cultura', pageNumber: 160, title: 'Cultura & Spettacolo', category: 'Cultura', accent: 'neutral', kicker: 'Cultura e Spettacoli', url: 'https://www.ansa.it/sito/notizie/cultura/cultura_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'cinema', pageNumber: 161, title: 'Cinema', category: 'Cultura', accent: 'amber', kicker: 'Cinema · Sale e festival', url: 'https://www.ansa.it/sito/notizie/cultura/cinema/cinema_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'libri', pageNumber: 162, title: 'Libri', category: 'Cultura', accent: 'neutral', kicker: 'Libri & Letteratura', url: 'https://www.ansa.it/sito/notizie/cultura/libri/libri_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'lifestyle', pageNumber: 165, title: 'Lifestyle & Moda', category: 'Società', accent: 'cyan', kicker: 'Lifestyle, Società e Tendenze', url: 'https://www.ansa.it/canale_lifestyle/notizie/lifestyle_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'scienza', pageNumber: 170, title: 'Scienza & Tech', category: 'Innovazione', accent: 'cyan', kicker: 'Scienza e Tecnologie', url: 'https://www.ansa.it/sito/notizie/tecnologia/tecnologia_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'ambiente', pageNumber: 171, title: 'Ambiente & Clima', category: 'Ambiente', accent: 'green', kicker: 'Ambiente e Sostenibilità', url: 'https://www.ansa.it/canale_ambiente/notizie/ambiente_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'salute', pageNumber: 172, title: 'Salute & Benessere', category: 'Salute', accent: 'green', kicker: 'Salute, Medicina e Benessere', url: 'https://www.ansa.it/canale_saluteebenessere/notizie/saluteebenessere_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'motori', pageNumber: 173, title: 'Motori', category: 'Auto & Moto', accent: 'amber', kicker: 'Motori, Auto e Mobilità', url: 'https://www.ansa.it/canale_motori/notizie/motori_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'terraegusto', pageNumber: 174, title: 'Cucina & Gusto', category: 'Società', accent: 'amber', kicker: 'Terra, Cucina ed Enogastronomia', url: 'https://www.ansa.it/canale_terraegusto/notizie/terraegusto_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'calcio', pageNumber: 201, title: 'Calcio', category: 'Sport', accent: 'green', kicker: 'Calcio Italiano ed Europeo', url: 'https://www.ansa.it/sito/notizie/sport/calcio/calcio_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
  { key: 'sport', pageNumber: 260, title: 'Altri Sport', category: 'Sport', accent: 'green', kicker: 'Altri Sport · Motori, Tennis e Basket', url: 'https://www.ansa.it/sito/notizie/sport/sport_rss.xml', source: 'ANSA', limit: 6, perPage: 3 },
];

export const REGIONAL_RSS_FEEDS: RssFeedDef[] = [
  { key: 'reg_lombardia', pageNumber: 321, title: 'Lombardia', category: 'Regioni', accent: 'green', kicker: 'Regioni · Lombardia', url: 'https://www.ansa.it/lombardia/notizie/lombardia_rss.xml', source: 'ANSA Lombardia', limit: 6, perPage: 3 },
  { key: 'reg_lazio', pageNumber: 322, title: 'Lazio', category: 'Regioni', accent: 'amber', kicker: 'Regioni · Lazio', url: 'https://www.ansa.it/lazio/notizie/lazio_rss.xml', source: 'ANSA Lazio', limit: 6, perPage: 3 },
  { key: 'reg_campania', pageNumber: 323, title: 'Campania', category: 'Regioni', accent: 'blue', kicker: 'Regioni · Campania', url: 'https://www.ansa.it/campania/notizie/campania_rss.xml', source: 'ANSA Campania', limit: 6, perPage: 3 },
  { key: 'reg_sicilia', pageNumber: 324, title: 'Sicilia', category: 'Regioni', accent: 'amber', kicker: 'Regioni · Sicilia', url: 'https://www.ansa.it/sicilia/notizie/sicilia_rss.xml', source: 'ANSA Sicilia', limit: 6, perPage: 3 },
  { key: 'reg_piemonte', pageNumber: 325, title: 'Piemonte', category: 'Regioni', accent: 'blue', kicker: 'Regioni · Piemonte', url: 'https://www.ansa.it/piemonte/notizie/piemonte_rss.xml', source: 'ANSA Piemonte', limit: 6, perPage: 3 },
  { key: 'reg_veneto', pageNumber: 326, title: 'Veneto', category: 'Regioni', accent: 'red', kicker: 'Regioni · Veneto', url: 'https://www.ansa.it/veneto/notizie/veneto_rss.xml', source: 'ANSA Veneto', limit: 6, perPage: 3 },
  { key: 'reg_toscana', pageNumber: 327, title: 'Toscana', category: 'Regioni', accent: 'red', kicker: 'Regioni · Toscana', url: 'https://www.ansa.it/toscana/notizie/toscana_rss.xml', source: 'ANSA Toscana', limit: 6, perPage: 3 },
  { key: 'reg_emilia', pageNumber: 328, title: 'Emilia-Romagna', category: 'Regioni', accent: 'green', kicker: 'Regioni · Emilia-Romagna', url: 'https://www.ansa.it/emiliaromagna/notizie/emiliaromagna_rss.xml', source: 'ANSA Emilia-R.', limit: 6, perPage: 3 },
  { key: 'reg_puglia', pageNumber: 329, title: 'Puglia', category: 'Regioni', accent: 'cyan', kicker: 'Regioni · Puglia', url: 'https://www.ansa.it/puglia/notizie/puglia_rss.xml', source: 'ANSA Puglia', limit: 6, perPage: 3 },
  { key: 'reg_sardegna', pageNumber: 330, title: 'Sardegna', category: 'Regioni', accent: 'cyan', kicker: 'Regioni · Sardegna', url: 'https://www.ansa.it/sardegna/notizie/sardegna_rss.xml', source: 'ANSA Sardegna', limit: 6, perPage: 3 },
  { key: 'reg_abruzzo', pageNumber: 331, title: 'Abruzzo', category: 'Regioni', accent: 'green', kicker: 'Regioni · Abruzzo', url: 'https://www.ansa.it/abruzzo/notizie/abruzzo_rss.xml', source: 'ANSA Abruzzo', limit: 6, perPage: 3 },
  { key: 'reg_basilicata', pageNumber: 332, title: 'Basilicata', category: 'Regioni', accent: 'amber', kicker: 'Regioni · Basilicata', url: 'https://www.ansa.it/basilicata/notizie/basilicata_rss.xml', source: 'ANSA Basilicata', limit: 6, perPage: 3 },
  { key: 'reg_calabria', pageNumber: 333, title: 'Calabria', category: 'Regioni', accent: 'blue', kicker: 'Regioni · Calabria', url: 'https://www.ansa.it/calabria/notizie/calabria_rss.xml', source: 'ANSA Calabria', limit: 6, perPage: 3 },
  { key: 'reg_fvg', pageNumber: 334, title: 'Friuli-Venezia Giulia', category: 'Regioni', accent: 'blue', kicker: 'Regioni · Friuli-V. Giulia', url: 'https://www.ansa.it/friuliveneziagiulia/notizie/friuliveneziagiulia_rss.xml', source: 'ANSA FVG', limit: 6, perPage: 3 },
  { key: 'reg_liguria', pageNumber: 335, title: 'Liguria', category: 'Regioni', accent: 'cyan', kicker: 'Regioni · Liguria', url: 'https://www.ansa.it/liguria/notizie/liguria_rss.xml', source: 'ANSA Liguria', limit: 6, perPage: 3 },
  { key: 'reg_marche', pageNumber: 336, title: 'Marche', category: 'Regioni', accent: 'amber', kicker: 'Regioni · Marche', url: 'https://www.ansa.it/marche/notizie/marche_rss.xml', source: 'ANSA Marche', limit: 6, perPage: 3 },
  { key: 'reg_molise', pageNumber: 337, title: 'Molise', category: 'Regioni', accent: 'green', kicker: 'Regioni · Molise', url: 'https://www.ansa.it/molise/notizie/molise_rss.xml', source: 'ANSA Molise', limit: 6, perPage: 3 },
  { key: 'reg_trentino', pageNumber: 338, title: 'Trentino-Alto Adige', category: 'Regioni', accent: 'red', kicker: 'Regioni · Trentino-A. Adige', url: 'https://www.ansa.it/trentino/notizie/trentino_rss.xml', source: 'ANSA Trentino', limit: 6, perPage: 3 },
  { key: 'reg_umbria', pageNumber: 339, title: 'Umbria', category: 'Regioni', accent: 'green', kicker: 'Regioni · Umbria', url: 'https://www.ansa.it/umbria/notizie/umbria_rss.xml', source: 'ANSA Umbria', limit: 6, perPage: 3 },
  { key: 'reg_vda', pageNumber: 340, title: "Valle d'Aosta", category: 'Regioni', accent: 'red', kicker: "Regioni · Valle d'Aosta", url: 'https://www.ansa.it/valledaosta/notizie/valledaosta_rss.xml', source: "ANSA Valle d'A.", limit: 6, perPage: 3 },
];

export const ALL_RSS_FEEDS: RssFeedDef[] = [...CORE_RSS_FEEDS, ...REGIONAL_RSS_FEEDS];

export const SOCCER_LEAGUES: SoccerLeagueDef[] = [
  { slug: 'ita.1', pageNumber: 203, title: 'Serie A · Classifica', kicker: 'Serie A', headline: 'Classifica ufficiale Serie A', accent: 'green', note: 'Legenda: G = Giocate, V/N/P = Vinte/Pareggiate/Perse, PT = Punti.', chunkSize: 10, limit: 20 },
  { slug: 'ita.2', pageNumber: 205, title: 'Serie B · Classifica', kicker: 'Serie B', headline: 'Classifica Serie B', accent: 'green', note: 'Legenda: G = Giocate, V/N/P = Vinte/Pareggiate/Perse, PT = Punti.', chunkSize: 10, limit: 20 },
  { slug: 'uefa.champions', pageNumber: 206, title: 'Champions League', kicker: 'UEFA Champions', headline: 'Classifica Champions League', accent: 'blue', note: 'Prime 24 posizioni della fase campionato.', chunkSize: 12, limit: 24 },
  { slug: 'uefa.europa', pageNumber: 207, title: 'Europa League', kicker: 'UEFA Europa', headline: 'Classifica Europa League', accent: 'amber', note: 'Prime 24 posizioni della fase campionato.', chunkSize: 12, limit: 24 },
  { slug: 'uefa.europa.conf', pageNumber: 208, title: 'Conference League', kicker: 'UEFA Conference', headline: 'Classifica Conference League', accent: 'green', note: 'Prime 24 posizioni della fase campionato.', chunkSize: 12, limit: 24 },
  { slug: 'eng.1', pageNumber: 210, title: 'Premier League', kicker: 'Inghilterra', headline: 'Classifica Premier League', accent: 'blue', note: 'Prime 20 squadre della Premier League inglese.', chunkSize: 10, limit: 20 },
  { slug: 'esp.1', pageNumber: 211, title: 'LaLiga Spagna', kicker: 'Spagna', headline: 'Classifica LaLiga', accent: 'red', note: 'Prime 20 squadre della Liga spagnola.', chunkSize: 10, limit: 20 },
  { slug: 'ger.1', pageNumber: 212, title: 'Bundesliga', kicker: 'Germania', headline: 'Classifica Bundesliga', accent: 'red', note: 'Squadre della Bundesliga tedesca.', chunkSize: 10, limit: 18 },
  { slug: 'fra.1', pageNumber: 213, title: 'Ligue 1 Francia', kicker: 'Francia', headline: 'Classifica Ligue 1', accent: 'blue', note: 'Squadre della Ligue 1 francese.', chunkSize: 10, limit: 18 },
];

export const RAI_CHANNELS: RaiChannelDef[] = [
  { slug: 'rai-1', channelKey: 'Rai 1', pageNumber: 501, title: 'Rai 1 · TV', accent: 'blue' },
  { slug: 'rai-2', channelKey: 'Rai 2', pageNumber: 502, title: 'Rai 2 · TV', accent: 'red' },
  { slug: 'rai-3', channelKey: 'Rai 3', pageNumber: 503, title: 'Rai 3 · TV', accent: 'green' },
  { slug: 'rai-4', channelKey: 'Rai 4', pageNumber: 504, title: 'Rai 4 · TV', accent: 'neutral' },
  { slug: 'rai-5', channelKey: 'Rai 5', pageNumber: 508, title: 'Rai 5 · TV', accent: 'amber' },
  { slug: 'rai-movie', channelKey: 'Rai Movie', pageNumber: 509, title: 'Rai Movie · TV', accent: 'red' },
  { slug: 'rai-premium', channelKey: 'Rai Premium', pageNumber: 510, title: 'Rai Premium · TV', accent: 'cyan' },
  { slug: 'rai-news-24', channelKey: 'Rai News 24', pageNumber: 511, title: 'Rai News 24 · TV', accent: 'blue' },
  { slug: 'rai-storia', channelKey: 'Rai Storia', pageNumber: 512, title: 'Rai Storia · TV', accent: 'amber' },
  { slug: 'rai-sport', channelKey: 'Rai Sport', pageNumber: 513, title: 'Rai Sport · TV', accent: 'green' },
  { slug: 'rai-gulp', channelKey: 'Rai Gulp', pageNumber: 514, title: 'Rai Gulp · TV', accent: 'cyan' },
  { slug: 'rai-yoyo', channelKey: 'Rai Yoyo', pageNumber: 516, title: 'Rai Yoyo · TV', accent: 'amber' },
];

export const MEDIASET_CHANNELS: MediasetChannelDef[] = [
  { callSign: 'C5', pageNumber: 505, title: 'Canale 5 · TV', accent: 'amber' },
  { callSign: 'I1', pageNumber: 506, title: 'Italia 1 · TV', accent: 'cyan' },
  { callSign: 'R4', pageNumber: 507, title: 'Rete 4 · TV', accent: 'green' },
  { callSign: 'LB', pageNumber: 520, title: '20 Mediaset · TV', accent: 'blue' },
  { callSign: 'KI', pageNumber: 521, title: 'Iris · TV', accent: 'neutral' },
  { callSign: 'KA', pageNumber: 522, title: 'La 5 · TV', accent: 'red' },
  { callSign: 'I2', pageNumber: 523, title: 'Italia 2 · TV', accent: 'cyan' },
  { callSign: 'LT', pageNumber: 524, title: 'Top Crime · TV', accent: 'amber' },
  { callSign: 'FU', pageNumber: 525, title: 'Focus · TV', accent: 'green' },
  { callSign: 'B6', pageNumber: 526, title: 'Cine34 · TV', accent: 'red' },
  { callSign: 'KQ', pageNumber: 527, title: 'Mediaset Extra · TV', accent: 'neutral' },
  { callSign: 'KF', pageNumber: 528, title: 'TGCom 24 · TV', accent: 'blue' },
];

export const ITALIAN_SEA_POINTS: SeaPointDef[] = [
  { sea: 'Mar Ligure', lat: 44.1, lon: 8.9 },
  { sea: 'Alto Tirreno', lat: 42.4, lon: 10.7 },
  { sea: 'Basso Tirreno', lat: 39.8, lon: 14.3 },
  { sea: 'Alto Adriatico', lat: 45.2, lon: 13.0 },
  { sea: 'Basso Adriatico', lat: 41.4, lon: 17.2 },
  { sea: 'Mar Ionio', lat: 38.4, lon: 17.6 },
  { sea: 'Canale di Sicilia', lat: 36.8, lon: 13.5 },
  { sea: 'Mare di Sardegna', lat: 40.3, lon: 7.9 },
];

export const ITALIAN_CITIES: Array<{ city: string; area: 'Nord' | 'Centro' | 'Sud'; lat: number; lon: number }> = [
  { city: 'Milano', area: 'Nord', lat: 45.4642, lon: 9.19 },
  { city: 'Torino', area: 'Nord', lat: 45.0703, lon: 7.6869 },
  { city: 'Venezia', area: 'Nord', lat: 45.4408, lon: 12.3155 },
  { city: 'Bologna', area: 'Nord', lat: 44.4949, lon: 11.3426 },
  { city: 'Firenze', area: 'Centro', lat: 43.7696, lon: 11.2558 },
  { city: 'Roma', area: 'Centro', lat: 41.9028, lon: 12.4964 },
  { city: 'Ancona', area: 'Centro', lat: 43.6158, lon: 13.5189 },
  { city: 'Perugia', area: 'Centro', lat: 43.1107, lon: 12.3908 },
  { city: 'Napoli', area: 'Sud', lat: 40.8518, lon: 14.2681 },
  { city: 'Bari', area: 'Sud', lat: 41.1171, lon: 16.8719 },
  { city: 'Palermo', area: 'Sud', lat: 38.1157, lon: 13.3615 },
  { city: 'Cagliari', area: 'Sud', lat: 39.2238, lon: 9.1217 },
];

export const WMO_LABELS: Record<number, string> = {
  0: 'Sereno',
  1: 'Poco nuvoloso',
  2: 'Parz. nuvoloso',
  3: 'Coperto',
  45: 'Nebbia',
  48: 'Nebbia gelata',
  51: 'Pioviggine',
  53: 'Pioggia debole',
  55: 'Pioggia fitta',
  61: 'Pioggia leggera',
  63: 'Pioggia moderata',
  65: 'Pioggia forte',
  66: 'Pioggia gelata',
  67: 'Pioggia gelata',
  71: 'Neve debole',
  73: 'Neve moderata',
  75: 'Neve intensa',
  77: 'Nevischio',
  80: 'Rovesci deboli',
  81: 'Rovesci',
  82: 'Rovesci forti',
  85: 'Rovesci di neve',
  86: 'Rovesci nevosi',
  95: 'Temporale',
  96: 'Temporale/grand.',
  99: 'Temporale forte',
};

export function describeWaveHeight(heightM: number): string {
  if (heightM < 0.1) return 'Calmo';
  if (heightM < 0.5) return 'Quasi calmo';
  if (heightM < 1.25) return 'Poco mosso';
  if (heightM < 2.5) return 'Mosso';
  if (heightM < 4.0) return 'Molto mosso';
  return 'Agitato';
}

export function describeAqi(aqi: number): string {
  if (aqi <= 20) return 'Ottima';
  if (aqi <= 40) return 'Buona';
  if (aqi <= 60) return 'Discreta';
  if (aqi <= 80) return 'Mediocre';
  if (aqi <= 100) return 'Scarsa';
  return 'Critica';
}
