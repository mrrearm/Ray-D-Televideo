import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ALL_RSS_FEEDS,
  CORE_RSS_FEEDS,
  DEFAULT_SHORTCUTS,
  ITALIAN_CITIES,
  ITALIAN_SEA_POINTS,
  MEDIASET_CHANNELS,
  METEO_SHORTCUTS,
  OROSCOPO_RSS_URL,
  RAI_CHANNELS,
  REGION_SHORTCUTS,
  REGIONAL_RSS_FEEDS,
  SOCCER_LEAGUES,
  SPORT_SHORTCUTS,
  TV_SHORTCUTS,
  WMO_LABELS,
  describeAqi,
  describeWaveHeight,
} from './src/utils/liveConstants.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type AccentKey = 'amber' | 'red' | 'green' | 'blue' | 'cyan' | 'neutral';

interface FastextShortcut {
  color: 'red' | 'green' | 'yellow' | 'blue';
  label: string;
  page: number;
}

interface RssItem {
  title: string;
  description: string;
  pubDate: string;
  link: string;
  source: string;
  timeFormatted: string;
}

interface WeatherRow {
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

interface SeaRow {
  sea: string;
  heightM: number;
  periodS: number;
  state: string;
}

interface AirRow {
  city: string;
  aqi: number;
  pm10: number;
  pm25: number;
  state: string;
}

interface F1Row {
  rank: number;
  name: string;
  points: number;
}

interface NbaRow {
  rank: number;
  team: string;
  wins: number;
  losses: number;
  pct: string;
}

interface CurrencyRow {
  pair: string;
  name: string;
  rate: string;
  base: string;
  date: string;
}

interface CryptoRow {
  symbol: string;
  name: string;
  priceEur: string;
  change24h: string;
  isPositive: boolean;
}

interface StandingRow {
  rank: number;
  team: string;
  played: number;
  wins: number;
  ties: number;
  losses: number;
  diff: number;
  points: number;
}

interface MatchRow {
  dateLabel: string;
  home: string;
  away: string;
  score: string;
  status: string;
  isLiveOrFinal: boolean;
}

interface TvProgramRow {
  time: string;
  title: string;
  info: string;
  isNow: boolean;
}

interface OnAirRow {
  channel: string;
  hour: string;
  current: string;
}

interface HoroscopeSign {
  sign: string;
  text: string;
  link?: string;
}

const TEAM_NAME_MAP: Record<string, string> = {
  'Inter Milan': 'Inter',
  'AC Milan': 'Milan',
  'AS Roma': 'Roma',
  'SSC Napoli': 'Napoli',
  'Hellas Verona': 'Verona',
  'Bayer Leverkusen': 'Leverkusen',
  'Paris Saint-Germain': 'PSG',
  'Bayern Munich': 'Bayern',
  'Real Madrid': 'Real Madrid',
  'Manchester City': 'Man City',
  'Manchester United': 'Man Utd',
  'Atletico Madrid': 'Atletico',
  'Borussia Dortmund': 'Dortmund',
  'Red Bull Leipzig': 'Lipsia',
  'RB Leipzig': 'Lipsia',
};

const ITALIAN_HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  agrave: 'à',
  Agrave: 'À',
  egrave: 'è',
  Egrave: 'È',
  eacute: 'é',
  Eacute: 'É',
  igrave: 'ì',
  Igrave: 'Ì',
  ograve: 'ò',
  Ograve: 'Ò',
  ugrave: 'ù',
  Ugrave: 'Ù',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  deg: '°',
  euro: '€',
  laquo: '«',
  raquo: '»',
};

function cleanTeamName(raw: string): string {
  return TEAM_NAME_MAP[raw] || raw;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_m, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&([a-zA-Z]+);/g, (full, name: string) => ITALIAN_HTML_ENTITIES[name] ?? full)
    .replace(/\s+/g, ' ')
    .trim();
}

function formatItalianTime(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '--:--';
  return new Intl.DateTimeFormat('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Rome',
  }).format(date);
}

function formatItalianMatchDate(dateInput: string): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '--/--';
  return new Intl.DateTimeFormat('it-IT', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Rome',
  })
    .format(date)
    .replace(/\./g, '')
    .replace(',', '');
}

function formatItalianDateTime(date: Date): string {
  return new Intl.DateTimeFormat('it-IT', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Rome',
  })
    .format(date)
    .replace(/\./g, '');
}

function getItalianDateSlug(date: Date): string {
  const parts = new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Rome',
  }).formatToParts(date);
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  return `${d}-${m}-${y}`;
}

function getItalianMinutesNow(date: Date): number {
  const parts = new Intl.DateTimeFormat('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Europe/Rome',
  }).formatToParts(date);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

function parseHhMmToMinutes(hhmm: string): number {
  const m = hhmm.match(/(\d{1,2}):(\d{2})/);
  if (!m) return -1;
  return Number(m[1]) * 60 + Number(m[2]);
}

function formatDurationShort(duration: string): string {
  if (!duration) return '';
  const parts = duration.split(':').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const mins = parts[0] * 60 + parts[1];
    return mins > 0 ? `${mins}'` : '';
  }
  return '';
}

function truncateLabel(text: string, maxLen = 28): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(re);
  return match ? decodeXmlEntities(match[1]) : '';
}

function parseRssXml(xml: string, source: string, limit = 8): RssItem[] {
  const items: RssItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (const rawItem of itemMatches) {
    if (items.length >= limit) break;
    const title = extractTag(rawItem, 'title');
    if (!title) continue;
    const description = extractTag(rawItem, 'description').slice(0, 240);
    const pubDate = extractTag(rawItem, 'pubDate');
    const link = extractTag(rawItem, 'link');
    items.push({
      title,
      description:
        description || 'Leggi gli aggiornamenti nella sezione dedicata di Ray D Televideo.',
      pubDate,
      link,
      source,
      timeFormatted: pubDate ? formatItalianTime(pubDate) : '--:--',
    });
  }
  return items;
}

const lastGoodRssServer = new Map<string, RssItem[]>();

async function fetchRssUrl(url: string, source: string, limit = 6, cacheKey?: string): Promise<RssItem[]> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(6000),
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; RayDTelevideo/1.0)',
          Accept: 'application/rss+xml, application/xml, text/xml',
        },
      });
      if (res.ok) {
        const text = await res.text();
        const items = parseRssXml(text, source, limit);
        if (items.length > 0) {
          if (cacheKey) lastGoodRssServer.set(cacheKey, items);
          return items;
        }
      }
    } catch {
      // retry once below
    }
    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 180));
    }
  }
  return cacheKey ? lastGoodRssServer.get(cacheKey) || [] : [];
}

async function fetchAllRssBatched(): Promise<Array<readonly [string, RssItem[]]>> {
  const results: Array<readonly [string, RssItem[]]> = [];
  const batchSize = 4;
  for (let i = 0; i < ALL_RSS_FEEDS.length; i += batchSize) {
    const batch = ALL_RSS_FEEDS.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(async (f) => [f.key, await fetchRssUrl(f.url, f.source, f.limit ?? 6, f.key)] as const)
    );
    results.push(...batchResults);
    if (i + batchSize < ALL_RSS_FEEDS.length) {
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  }
  return results;
}

async function fetchWeather(): Promise<WeatherRow[]> {
  try {
    const lats = ITALIAN_CITIES.map((c) => c.lat).join(',');
    const lons = ITALIAN_CITIES.map((c) => c.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Europe%2FRome&forecast_days=1`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return [];
    const raw = (await res.json()) as Array<{
      current?: { temperature_2m?: number; weather_code?: number; wind_speed_10m?: number };
      daily?: {
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        precipitation_probability_max?: number[];
        weather_code?: number[];
      };
    }>;
    if (!Array.isArray(raw)) return [];

    return ITALIAN_CITIES.map((city, idx) => {
      const entry = raw[idx];
      const code = entry?.current?.weather_code ?? entry?.daily?.weather_code?.[0] ?? 0;
      return {
        city: city.city,
        area: city.area,
        current: Math.round(entry?.current?.temperature_2m ?? 0),
        min: Math.round(entry?.daily?.temperature_2m_min?.[0] ?? 0),
        max: Math.round(entry?.daily?.temperature_2m_max?.[0] ?? 0),
        condition: WMO_LABELS[code] || 'Variabile',
        code,
        windKmh: Math.round(entry?.current?.wind_speed_10m ?? 0),
        rainProb: Math.round(entry?.daily?.precipitation_probability_max?.[0] ?? 0),
      };
    });
  } catch {
    return [];
  }
}

async function fetchMarine(): Promise<SeaRow[]> {
  try {
    const lats = ITALIAN_SEA_POINTS.map((s) => s.lat).join(',');
    const lons = ITALIAN_SEA_POINTS.map((s) => s.lon).join(',');
    const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lats}&longitude=${lons}&current=wave_height,wave_period&timezone=Europe%2FRome`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return [];
    const raw = (await res.json()) as Array<{
      current?: { wave_height?: number; wave_period?: number };
    }>;
    if (!Array.isArray(raw)) return [];
    return ITALIAN_SEA_POINTS.map((pt, idx) => {
      const heightM = Number((raw[idx]?.current?.wave_height ?? 0).toFixed(2));
      const periodS = Math.round(raw[idx]?.current?.wave_period ?? 0);
      return {
        sea: pt.sea,
        heightM,
        periodS,
        state: describeWaveHeight(heightM),
      };
    });
  } catch {
    return [];
  }
}

async function fetchAirQuality(): Promise<AirRow[]> {
  try {
    const lats = ITALIAN_CITIES.map((c) => c.lat).join(',');
    const lons = ITALIAN_CITIES.map((c) => c.lon).join(',');
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=european_aqi,pm10,pm2_5`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return [];
    const raw = (await res.json()) as Array<{
      current?: { european_aqi?: number; pm10?: number; pm2_5?: number };
    }>;
    if (!Array.isArray(raw)) return [];
    return ITALIAN_CITIES.map((c, idx) => {
      const aqi = Math.round(raw[idx]?.current?.european_aqi ?? 0);
      return {
        city: c.city,
        aqi,
        pm10: Math.round(raw[idx]?.current?.pm10 ?? 0),
        pm25: Math.round(raw[idx]?.current?.pm2_5 ?? 0),
        state: describeAqi(aqi),
      };
    });
  } catch {
    return [];
  }
}

async function fetchF1Standings(): Promise<{ drivers: F1Row[]; constructors: F1Row[] }> {
  try {
    const res = await fetch('https://site.api.espn.com/apis/v2/sports/racing/f1/standings', {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return { drivers: [], constructors: [] };
    const data = (await res.json()) as {
      children?: Array<{
        name?: string;
        standings?: {
          entries?: Array<{
            athlete?: { displayName?: string };
            team?: { displayName?: string };
            stats?: Array<{ name?: string; value?: number }>;
          }>;
        };
      }>;
    };
    const parseGroup = (key: string, ptStat: string): F1Row[] => {
      const grp = data.children?.find((c) => (c.name || '').toLowerCase().includes(key));
      return (grp?.standings?.entries || [])
        .map((e, idx) => {
          const rank = e.stats?.find((s) => s.name === 'rank')?.value ?? idx + 1;
          const pts = e.stats?.find((s) => s.name === ptStat || s.name === 'points')?.value ?? 0;
          return {
            rank: Math.round(rank),
            name: e.athlete?.displayName || e.team?.displayName || 'N/D',
            points: Math.round(pts),
          };
        })
        .sort((a, b) => a.rank - b.rank);
    };
    return {
      drivers: parseGroup('driver', 'championshipPts'),
      constructors: parseGroup('constructor', 'points'),
    };
  } catch {
    return { drivers: [], constructors: [] };
  }
}

async function fetchNbaStandings(): Promise<{ east: NbaRow[]; west: NbaRow[] }> {
  try {
    const res = await fetch('https://site.api.espn.com/apis/v2/sports/basketball/nba/standings', {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return { east: [], west: [] };
    const data = (await res.json()) as {
      children?: Array<{
        name?: string;
        standings?: {
          entries?: Array<{
            team?: { shortDisplayName?: string; displayName?: string };
            stats?: Array<{ name?: string; value?: number }>;
          }>;
        };
      }>;
    };
    const parseConf = (key: string): NbaRow[] => {
      const grp = data.children?.find((c) => (c.name || '').toLowerCase().includes(key));
      return (grp?.standings?.entries || [])
        .map((e) => {
          const wins = Math.round(e.stats?.find((s) => s.name === 'wins')?.value ?? 0);
          const losses = Math.round(e.stats?.find((s) => s.name === 'losses')?.value ?? 0);
          const pctVal = e.stats?.find((s) => s.name === 'winPercent')?.value ?? 0;
          const seed = e.stats?.find((s) => s.name === 'playoffSeed')?.value ?? 99;
          return {
            rank: Math.round(seed),
            team: e.team?.shortDisplayName || e.team?.displayName || 'N/D',
            wins,
            losses,
            pct: pctVal.toFixed(3),
          };
        })
        .sort((a, b) => a.rank - b.rank)
        .map((r, i) => ({ ...r, rank: i + 1 }));
    };
    return { east: parseConf('east'), west: parseConf('west') };
  } catch {
    return { east: [], west: [] };
  }
}

async function fetchCurrencies(): Promise<{ date: string; rates: CurrencyRow[] }> {
  const labels: Record<string, string> = {
    USD: 'Dollaro USA',
    GBP: 'Sterlina UK',
    CHF: 'Franco Svizzero',
    JPY: 'Yen Giapponese',
    CAD: 'Dollaro Canadese',
    SEK: 'Corona Svedese',
    AUD: 'Dollaro Australiano',
    CNY: 'Yuan Cinese',
  };
  try {
    const res = await fetch(
      'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF,JPY,CAD,SEK,AUD,CNY',
      { signal: AbortSignal.timeout(4500) }
    );
    if (!res.ok) return { date: '', rates: [] };
    const data = (await res.json()) as {
      date?: string;
      rates?: Record<string, number>;
    };
    if (!data.rates) return { date: '', rates: [] };
    const dateStr = data.date || '';
    const rates: CurrencyRow[] = Object.entries(data.rates).map(([code, val]) => ({
      pair: `EUR/${code}`,
      name: labels[code] || code,
      rate: code === 'JPY' ? val.toFixed(2) : val.toFixed(4),
      base: 'EUR',
      date: dateStr,
    }));
    return { date: dateStr, rates };
  } catch {
    return { date: '', rates: [] };
  }
}

async function fetchCrypto(): Promise<CryptoRow[]> {
  const defs = [
    { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
    { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
    { id: 'solana', symbol: 'SOL', name: 'Solana' },
    { id: 'ripple', symbol: 'XRP', name: 'Ripple' },
    { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
  ];
  try {
    const ids = defs.map((d) => d.id).join(',');
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=eur&include_24hr_change=true`,
      { signal: AbortSignal.timeout(4500) }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as Record<string, { eur?: number; eur_24h_change?: number }>;
    return defs
      .filter((d) => typeof data[d.id]?.eur === 'number')
      .map((d) => {
        const price = data[d.id].eur ?? 0;
        const chg = data[d.id].eur_24h_change ?? 0;
        return {
          symbol: d.symbol,
          name: d.name,
          priceEur: new Intl.NumberFormat('it-IT', {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: price >= 100 ? 0 : 2,
          }).format(price),
          change24h: `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%`,
          isPositive: chg >= 0,
        };
      });
  } catch {
    return [];
  }
}

const lastGoodLeaguesServer = new Map<string, { season: string; rows: StandingRow[] }>();
const lastGoodRaiTvServer = new Map<number, TvProgramRow[]>();
const lastGoodMediasetTvServer = new Map<number, TvProgramRow[]>();

async function runBatched<T, R>(items: T[], batchSize: number, delayMs: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const chunk = items.slice(i, i + batchSize);
    results.push(...(await Promise.all(chunk.map(fn))));
    if (i + batchSize < items.length) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  return results;
}

async function fetchSoccerStandings(leagueSlug: string): Promise<{ season: string; rows: StandingRow[] }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/soccer/${leagueSlug}/standings`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (!res.ok) {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 150));
        continue;
      }
    const data = (await res.json()) as {
      children?: Array<{
        abbreviation?: string;
        standings?: {
          entries?: Array<{
            team?: { shortDisplayName?: string; displayName?: string; name?: string };
            stats?: Array<{ name?: string; value?: number }>;
          }>;
        };
      }>;
    };
    const child = data.children?.[0];
    const entries = child?.standings?.entries || [];
    const getStat = (stats: Array<{ name?: string; value?: number }> | undefined, name: string) =>
      Math.round(stats?.find((s) => s.name === name)?.value ?? 0);

    const rows: StandingRow[] = entries
      .map((entry, idx) => ({
        rank: getStat(entry.stats, 'rank') || idx + 1,
        team: cleanTeamName(
          entry.team?.shortDisplayName || entry.team?.name || entry.team?.displayName || 'Squadra'
        ),
        played: getStat(entry.stats, 'gamesPlayed'),
        wins: getStat(entry.stats, 'wins'),
        ties: getStat(entry.stats, 'ties'),
        losses: getStat(entry.stats, 'losses'),
        diff: getStat(entry.stats, 'pointDifferential'),
        points: getStat(entry.stats, 'points'),
      }))
      .sort((a, b) => a.rank - b.rank);

      const result = { season: child?.abbreviation || '', rows };
      if (rows.length > 0) lastGoodLeaguesServer.set(leagueSlug, result);
      return result;
    } catch {
      if (attempt === 0) await new Promise((r) => setTimeout(r, 150));
    }
  }
  return lastGoodLeaguesServer.get(leagueSlug) || { season: '', rows: [] };
}

interface EspnScoreboardResponse {
  leagues?: Array<{ calendar?: Array<string | { startDate?: string }> }>;
  events?: Array<{
    id?: string;
    date?: string;
    status?: { type?: { state?: string; shortDetail?: string } };
    competitions?: Array<{
      competitors?: Array<{
        homeAway?: string;
        score?: string;
        team?: { shortDisplayName?: string; name?: string };
      }>;
    }>;
  }>;
}

interface SoccerRounds {
  recent: MatchRow[];
  upcoming: MatchRow[];
  next: MatchRow[];
}

function parseEspnEvents(events: EspnScoreboardResponse['events']): Array<MatchRow & { id: string; ts: number }> {
  return (events || []).map((ev) => {
    const comps = ev.competitions?.[0]?.competitors || [];
    const home = comps.find((c) => c.homeAway === 'home') || comps[0];
    const away = comps.find((c) => c.homeAway === 'away') || comps[1];
    const state = ev.status?.type?.state || 'pre';
    const isLiveOrFinal = state === 'in' || state === 'post';
    const rawDate = ev.date || '';
    const ts = new Date(rawDate).getTime() || 0;
    return {
      id: ev.id || `${home?.team?.name || ''}-${away?.team?.name || ''}-${rawDate}`,
      ts,
      dateLabel: formatItalianMatchDate(rawDate),
      home: cleanTeamName(home?.team?.shortDisplayName || home?.team?.name || 'Casa'),
      away: cleanTeamName(away?.team?.shortDisplayName || away?.team?.name || 'Ospite'),
      score: isLiveOrFinal ? `${home?.score ?? 0}-${away?.score ?? 0}` : 'vs',
      status:
        state === 'post'
          ? 'Finale'
          : state === 'in'
            ? ev.status?.type?.shortDetail || 'In corso'
            : formatItalianMatchDate(rawDate),
      isLiveOrFinal,
    };
  });
}

function clusterCalendarDates(calendar: Array<string | { startDate?: string }> | undefined): string[][] {
  const days = Array.from(
    new Set(
      (calendar || [])
        .map((item) => (typeof item === 'string' ? item : item?.startDate || ''))
        .map((s) => s.slice(0, 10))
        .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s))
    )
  ).sort();
  const clusters: string[][] = [];
  for (const day of days) {
    const prevCluster = clusters[clusters.length - 1];
    if (!prevCluster) {
      clusters.push([day]);
      continue;
    }
    const prevMs = Date.parse(`${prevCluster[prevCluster.length - 1]}T12:00:00Z`);
    const curMs = Date.parse(`${day}T12:00:00Z`);
    const diffDays = (curMs - prevMs) / 86400000;
    if (diffDays <= 1) {
      prevCluster.push(day);
    } else {
      clusters.push([day]);
    }
  }
  return clusters;
}

function dedupeSortMatches(list: Array<MatchRow & { id: string; ts: number }>): MatchRow[] {
  const map = new Map<string, MatchRow & { id: string; ts: number }>();
  for (const m of list) map.set(m.id, m);
  return Array.from(map.values())
    .sort((a, b) => a.ts - b.ts)
    .map(({ dateLabel, home, away, score, status, isLiveOrFinal }) => ({
      dateLabel,
      home,
      away,
      score,
      status,
      isLiveOrFinal,
    }));
}

async function fetchEspnDateEvents(leagueSlug: string, ymdHyphen: string): Promise<Array<MatchRow & { id: string; ts: number }>> {
  const compact = ymdHyphen.replace(/-/g, '');
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueSlug}/scoreboard?dates=${compact}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as EspnScoreboardResponse;
    return parseEspnEvents(data.events);
  } catch {
    return [];
  }
}

const lastGoodRoundsServer = new Map<string, SoccerRounds>();

async function fetchSoccerMatchdays(leagueSlug: string, nowDate: Date): Promise<SoccerRounds> {
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueSlug}/scoreboard`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return lastGoodRoundsServer.get(leagueSlug) || { recent: [], upcoming: [], next: [] };
    const data = (await res.json()) as EspnScoreboardResponse;
    const baseEvents = parseEspnEvents(data.events);
    const clusters = clusterCalendarDates(data.leagues?.[0]?.calendar);
    if (clusters.length === 0) {
      const base = dedupeSortMatches(baseEvents);
      const out = { recent: base.filter((m) => m.isLiveOrFinal), upcoming: base.filter((m) => !m.isLiveOrFinal), next: [] };
      if (base.length > 0) lastGoodRoundsServer.set(leagueSlug, out);
      return out;
    }

    const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(nowDate);
    let recentIdx = -1;
    let upcomingIdx = -1;
    for (let i = 0; i < clusters.length; i++) {
      const first = clusters[i][0];
      const last = clusters[i][clusters[i].length - 1];
      if (last < todayStr) {
        recentIdx = i;
      } else if (first <= todayStr && todayStr <= last) {
        recentIdx = i;
        upcomingIdx = i;
        break;
      } else if (upcomingIdx === -1) {
        upcomingIdx = i;
        break;
      }
    }
    const nextIdx = upcomingIdx >= 0 && upcomingIdx + 1 < clusters.length ? upcomingIdx + 1 : -1;

    const neededDates = new Set<string>();
    const addDates = (idx: number) => {
      if (idx >= 0 && clusters[idx]) {
        for (const d of clusters[idx].slice(0, 5)) neededDates.add(d);
      }
    };
    addDates(recentIdx);
    addDates(upcomingIdx);
    addDates(nextIdx);

    const byDate = new Map<string, Array<MatchRow & { id: string; ts: number }>>();
    for (const ev of baseEvents) {
      const dayKey = new Date(ev.ts).toISOString().slice(0, 10);
      if (!byDate.has(dayKey)) byDate.set(dayKey, []);
      byDate.get(dayKey)!.push(ev);
    }

    const toFetch = Array.from(neededDates).filter((d) => !byDate.has(d));
    const fetched = await runBatched(toFetch, 4, 40, async (d) => [d, await fetchEspnDateEvents(leagueSlug, d)] as const);
    for (const [d, evs] of fetched) byDate.set(d, evs);

    const gather = (idx: number) => {
      if (idx < 0 || !clusters[idx]) return [];
      const acc: Array<MatchRow & { id: string; ts: number }> = [];
      for (const d of clusters[idx]) {
        const list = byDate.get(d);
        if (list) acc.push(...list);
      }
      return dedupeSortMatches(acc);
    };

    const result: SoccerRounds = {
      recent: gather(recentIdx),
      upcoming: gather(upcomingIdx),
      next: gather(nextIdx),
    };
    if (result.recent.length === 0 && result.upcoming.length === 0) {
      result.upcoming = dedupeSortMatches(baseEvents);
    }
    if (result.recent.length > 0 || result.upcoming.length > 0) {
      lastGoodRoundsServer.set(leagueSlug, result);
    }
    return result;
  } catch {
    return lastGoodRoundsServer.get(leagueSlug) || { recent: [], upcoming: [], next: [] };
  }
}

async function fetchRaiOnAir(): Promise<OnAirRow[]> {
  try {
    const res = await fetch('https://www.raiplay.it/palinsesto/onAir.json', {
      signal: AbortSignal.timeout(4500),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      on_air?: Array<{
        channel?: string;
        currentItem?: { hour?: string; name?: string };
      }>;
    };
    const allowed = new Set(RAI_CHANNELS.map((c) => c.channelKey));
    return (data.on_air || [])
      .filter((ch) => ch.channel && allowed.has(ch.channel))
      .map((ch) => ({
        channel: String(ch.channel),
        hour: ch.currentItem?.hour || '--:--',
        current: decodeXmlEntities(ch.currentItem?.name || ''),
      }));
  } catch {
    return [];
  }
}

async function fetchRaiChannelSchedule(
  slug: string,
  channelKey: string,
  nowDate: Date
): Promise<TvProgramRow[]> {
  try {
    const dateSlug = getItalianDateSlug(nowDate);
    const res = await fetch(
      `https://www.raiplay.it/palinsesto/app/old/${slug}/${dateSlug}.json`,
      {
        signal: AbortSignal.timeout(5000),
        headers: { 'User-Agent': 'Mozilla/5.0' },
      }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as Record<
      string,
      Array<{
        palinsesto?: Array<{
          programmi?: Array<{
            timePublished?: string;
            name?: string;
            duration?: string;
          }>;
        }>;
      }>
    >;
    const programmi = data[channelKey]?.[0]?.palinsesto?.[0]?.programmi || [];
    const nowMin = getItalianMinutesNow(nowDate);
    const parsed = programmi
      .filter((p) => p.timePublished && p.name)
      .map((p) => {
        const startMin = parseHhMmToMinutes(p.timePublished || '');
        const cleanName = decodeXmlEntities(p.name || '')
          .replace(/\s*-\s*Puntata del\s+\d{2}\/\d{2}\/\d{4}/i, '')
          .replace(/\s+del\s+\d{2}\/\d{2}\/\d{4}/i, '')
          .trim();
        return {
          time: String(p.timePublished),
          title: cleanName,
          info: formatDurationShort(p.duration || ''),
          startMin,
        };
      });

    let activeIdx = -1;
    for (let i = 0; i < parsed.length; i++) {
      if (parsed[i].startMin >= 0 && parsed[i].startMin <= nowMin) {
        activeIdx = i;
      }
    }

    const rows = parsed.map((p, idx) => ({
      time: p.time,
      title: p.title,
      info: p.info,
      isNow: idx === activeIdx,
    }));
    const chNum = RAI_CHANNELS.find((c) => c.slug === slug)?.pageNumber;
    if (rows.length > 0 && chNum) lastGoodRaiTvServer.set(chNum, rows);
    return rows;
  } catch {
    const chNum = RAI_CHANNELS.find((c) => c.slug === slug)?.pageNumber;
    return (chNum && lastGoodRaiTvServer.get(chNum)) || [];
  }
}

async function fetchMediasetSchedule(callSign: string, nowDate: Date): Promise<TvProgramRow[]> {
  const chNum = MEDIASET_CHANNELS.find((c) => c.callSign === callSign)?.pageNumber;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const nowMs = nowDate.getTime();
      const fromMs = nowMs - 60 * 60 * 1000;
      const toMs = nowMs + 18 * 60 * 60 * 1000;
      const url = `https://api-ott-prod-fe.mediaset.net/PROD/play/feed/allListingFeedEpg/v2.0?byListingTime=${fromMs}~${toMs}&byCallSign=${callSign}`;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(7000),
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!res.ok) {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 200));
        continue;
      }
    const data = (await res.json()) as {
      response?: {
        entries?: Array<{
          listings?: Array<{
            startTime?: number;
            endTime?: number;
            program?: Record<string, unknown>;
          }>;
        }>;
      };
    };
    const listings = data.response?.entries?.[0]?.listings || [];
      const rows = listings
        .filter((l) => l.startTime && l.program)
        .map((l) => {
          const p = l.program || {};
          const rawTitle =
            (typeof p['mediasetprogram$brandTitle'] === 'string' && p['mediasetprogram$brandTitle']) ||
            (typeof p['mediasetprogram$seriesTitle'] === 'string' && p['mediasetprogram$seriesTitle']) ||
            (typeof p.title === 'string' && p.title) ||
            'Programma';
          const cleaned = decodeXmlEntities(rawTitle)
            .replace(/\s+\d{2}\/\d{2}\/\d{4}$/, '')
            .replace(/\s*-\s*$/, '')
            .trim();
          const startMs = l.startTime || 0;
          const endMs = l.endTime || 0;
          const mins = endMs > startMs ? Math.round((endMs - startMs) / 60000) : 0;
          return {
            time: formatItalianTime(new Date(startMs)),
            title: cleaned,
            info: mins > 0 ? `${mins}'` : '',
            isNow: startMs <= nowMs && nowMs < endMs,
          };
        });
      if (rows.length > 0 && chNum) lastGoodMediasetTvServer.set(chNum, rows);
      return rows;
    } catch {
      if (attempt === 0) await new Promise((r) => setTimeout(r, 200));
    }
  }
  return (chNum && lastGoodMediasetTvServer.get(chNum)) || [];
}

async function fetchHoroscope(): Promise<HoroscopeSign[]> {
  try {
    const res = await fetch(OROSCOPO_RSS_URL, {
      signal: AbortSignal.timeout(4500),
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = parseRssXml(xml, 'Il Messaggero', 12);
    return items.map((it) => ({ sign: it.title, text: it.description, link: it.link }));
  } catch {
    return [];
  }
}

function buildNewsSubpages(items: RssItem[], leadKicker: string, perPage = 3) {
  const chunks: RssItem[][] = [];
  for (let i = 0; i < items.length; i += perPage) chunks.push(items.slice(i, i + perPage));
  const total = Math.max(chunks.length, 1);
  return chunks.map((chunk, index) => {
    const blocks: Array<Record<string, unknown>> = [];
    if (index === 0) {
      const hero = chunk[0];
      blocks.push({ type: 'kicker', text: leadKicker });
      blocks.push({ type: 'headline', text: hero.title, size: 'lg' });
      blocks.push({ type: 'lead', text: hero.description });
      if (chunk.length > 1) {
        blocks.push({ type: 'divider' });
        blocks.push({
          type: 'news-list',
          items: chunk.slice(1).map((item) => ({
            time: item.timeFormatted,
            title: item.title,
            summary: item.description,
            source: item.source,
            link: item.link,
          })),
        });
      }
    } else {
      blocks.push({ type: 'kicker', text: `${leadKicker} · Seguito` });
      blocks.push({
        type: 'news-list',
        items: chunk.map((item) => ({
          time: item.timeFormatted,
          title: item.title,
          summary: item.description,
          source: item.source,
          link: item.link,
        })),
      });
    }
    return {
      number: index + 1,
      total,
      heading: index === 0 ? 'In evidenza' : `Pagina ${index + 1}`,
      blocks,
    };
  });
}

function buildStandingsSubpages(
  titleKicker: string,
  headline: string,
  rows: StandingRow[],
  noteText: string,
  chunkSize = 10,
  limit = 20
) {
  const sliced = rows.slice(0, limit);
  const chunks: StandingRow[][] = [];
  for (let i = 0; i < sliced.length; i += chunkSize) chunks.push(sliced.slice(i, i + chunkSize));
  const total = Math.max(chunks.length, 1);
  return chunks.map((chunk, idx) => ({
    number: idx + 1,
    total,
    heading: `${chunk[0]?.rank ?? 1}–${chunk[chunk.length - 1]?.rank ?? chunk.length}`,
    blocks: [
      {
        type: 'kicker',
        text: `${titleKicker} · Posizioni ${chunk[0]?.rank ?? 1}–${chunk[chunk.length - 1]?.rank ?? chunk.length}`,
      },
      { type: 'headline', text: headline, size: 'md' },
      {
        type: 'data-table',
        headers: ['Squadra', 'G · V/N/P', 'PT'],
        rows: chunk.map((r) => ({
          col1: `${r.rank}. ${r.team}`,
          col2: `${r.played} · ${r.wins}/${r.ties}/${r.losses}`,
          col3: String(r.points),
          highlight: r.rank <= 4,
        })),
      },
      ...(idx === total - 1
        ? [
            { type: 'divider' },
            { type: 'note', label: 'Aggiornamento', text: noteText },
          ]
        : []),
    ],
  }));
}

function buildTvChannelSubpages(
  pageNumber: number,
  channelName: string,
  rows: TvProgramRow[]
): Array<Record<string, unknown>> {
  if (rows.length === 0) return [];
  const nowIdx = rows.findIndex((r) => r.isNow);
  const startIdx = nowIdx > 0 ? nowIdx - 1 : 0;
  const upcoming = rows.slice(startIdx, startIdx + 12);
  const earlier = startIdx > 0 ? rows.slice(0, Math.min(startIdx, 12)) : [];
  const later = rows.slice(startIdx + 12, startIdx + 24);

  const subDefs: Array<{ heading: string; kicker: string; headline: string; data: TvProgramRow[] }> = [
    {
      heading: 'In onda & Oggi',
      kicker: `${channelName} · Pagina ${pageNumber}`,
      headline: `Palinsesto di oggi · ${channelName}`,
      data: upcoming,
    },
  ];
  if (later.length > 0) {
    subDefs.push({
      heading: 'Seguito / Sera',
      kicker: `${channelName} · Seguito programmazione`,
      headline: `Prossime trasmissioni ${channelName}`,
      data: later,
    });
  } else if (earlier.length > 0) {
    subDefs.push({
      heading: 'Mattina / Prima',
      kicker: `${channelName} · Fascia precedente`,
      headline: 'Programmi già trasmessi',
      data: earlier,
    });
  }

  const total = subDefs.length;
  return subDefs.map((pg, idx) => ({
    number: idx + 1,
    total,
    heading: pg.heading,
    blocks: [
      { type: 'kicker', text: pg.kicker },
      { type: 'headline', text: pg.headline, size: 'md' },
      {
        type: 'data-table',
        headers: ['Ora', 'Programma', 'Dur.'],
        rows: pg.data.map((r) => ({
          col1: r.isNow ? `▶ ${r.time}` : r.time,
          col2: truncateLabel(r.title, 28),
          col3: r.isNow ? 'ORA' : r.info,
          highlight: r.isNow,
        })),
      },
      ...(idx === total - 1
        ? [
            { type: 'divider' },
            {
              type: 'note',
              label: 'Guida TV',
              text: '501-504/508-513 Rai · 505-507 Mediaset · 515 In onda ora · 576 Oroscopo.',
              linkPage: 500,
            },
          ]
        : []),
    ],
  }));
}

function buildHoroscopeSubpages(signs: HoroscopeSign[], updatedLabel: string) {
  const chunks: HoroscopeSign[][] = [];
  for (let i = 0; i < signs.length; i += 3) chunks.push(signs.slice(i, i + 3));
  const total = Math.max(chunks.length, 1);
  return chunks.map((chunk, idx) => ({
    number: idx + 1,
    total,
    heading: chunk.map((s) => s.sign).join(' · '),
    blocks: [
      { type: 'kicker', text: 'Oroscopo del Giorno · Pagina 576' },
      { type: 'headline', text: `Segni zodiacali · ${idx + 1}/${total}`, size: 'md' },
      {
        type: 'news-list',
        items: chunk.map((s) => ({
          time: 'Oggi',
          title: s.sign,
          summary: s.text,
          source: 'Il Messaggero',
          link: s.link,
        })),
      },
      ...(idx === total - 1
        ? [
            { type: 'divider' },
            {
              type: 'note',
              label: 'Edizione',
              text: `Previsioni astrologiche giornaliere aggiornate (${updatedLabel}). Fonte pubblica Il Messaggero.`,
            },
          ]
        : []),
    ],
  }));
}

interface CachedPayload {
  timestamp: number;
  signature: string;
  data: {
    fetchedAt: string;
    editionLabel: string;
    liveSources: string[];
    pages: Array<Record<string, unknown>>;
  };
}

let cachedPayload: CachedPayload | null = null;
let inFlightBuild: Promise<CachedPayload['data']> | null = null;
const CACHE_TTL_MS = 60 * 1000;
const sseClients = new Set<express.Response>();

function computeSignature(pages: Array<Record<string, unknown>>): string {
  return pages
    .map((p) => {
      const subs = (p.subpages as Array<{ blocks?: Array<Record<string, unknown>> }>) || [];
      const firstBlock = subs[0]?.blocks?.find(
        (b) =>
          b.type === 'headline' ||
          b.type === 'weather-table' ||
          b.type === 'currency-table' ||
          b.type === 'data-table'
      );
      const key = firstBlock
        ? firstBlock.type === 'headline'
          ? String(firstBlock.text || '')
          : JSON.stringify(firstBlock).slice(0, 120)
        : '';
      return `${String(p.number)}:${key}`;
    })
    .join('|');
}

function broadcastUpdate(data: CachedPayload['data'], signature: string) {
  if (sseClients.size === 0) return;
  const message = `event: update\ndata: ${JSON.stringify({ ...data, signature })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}

async function buildLivePayload(forceRefresh = false) {
  if (!forceRefresh && cachedPayload && Date.now() - cachedPayload.timestamp < CACHE_TTL_MS) {
    return cachedPayload.data;
  }
  if (inFlightBuild) return inFlightBuild;

  inFlightBuild = (async () => {
    const previousSig = cachedPayload?.signature || '';
    const now = new Date();

    const [
      rssEntries,
      leagueEntries,
      serieAScoreboard,
      coppaItalia,
      f1,
      nba,
      raiResults,
      mediasetResults,
      raiOnAir,
      weather,
      marine,
      airQuality,
      currencies,
      crypto,
      horoscope,
    ] = await Promise.all([
      fetchAllRssBatched(),
      runBatched(SOCCER_LEAGUES, 3, 80, async (l) => [l.slug, await fetchSoccerStandings(l.slug)] as const),
      fetchSoccerMatchdays('ita.1', now),
      fetchSoccerMatchdays('ita.coppa_italia', now),
      fetchF1Standings(),
      fetchNbaStandings(),
      runBatched(RAI_CHANNELS, 3, 120, async (ch) => [ch.pageNumber, await fetchRaiChannelSchedule(ch.slug, ch.channelKey, now)] as const),
      runBatched(MEDIASET_CHANNELS, 3, 100, async (ch) => [ch.pageNumber, await fetchMediasetSchedule(ch.callSign, now)] as const),
      fetchRaiOnAir(),
      fetchWeather(),
      fetchMarine(),
      fetchAirQuality(),
      fetchCurrencies(),
      fetchCrypto(),
      fetchHoroscope(),
    ]);

    const rssMap = new Map<string, RssItem[]>(rssEntries);
    const leagueMap = new Map<string, { season: string; rows: StandingRow[] }>(leagueEntries);
    const raiTvMap = new Map<number, TvProgramRow[]>(raiResults);
    const mediasetTvMap = new Map<number, TvProgramRow[]>(mediasetResults);

    const updatedLabel = formatItalianDateTime(now);
    const top = (rssMap.get('top')?.length ? rssMap.get('top') : rssMap.get('raiTop')) || [];
    const calcio = (rssMap.get('calcio')?.length ? rssMap.get('calcio') : rssMap.get('sport')) || [];

    const liveSources: string[] = [];
    if (top.length > 0) liveSources.push('ANSA');
    if ((rssMap.get('raiTop') || []).length > 0) liveSources.push('RaiNews');
    if ((leagueMap.get('ita.1')?.rows || []).length > 0) liveSources.push('ESPN Sport');
    if (raiOnAir.length > 0 || (raiTvMap.get(501) || []).length > 0) liveSources.push('RaiPlay');
    if ((mediasetTvMap.get(505) || []).length > 0) liveSources.push('Mediaset');
    if (horoscope.length > 0) liveSources.push('Oroscopo');
    if (weather.length > 0) liveSources.push('Open-Meteo');
    if (currencies.rates.length > 0) liveSources.push('BCE');
    if (crypto.length > 0) liveSources.push('CoinGecko');

    const pages: Array<Record<string, unknown>> = [];
    const makePage = (
      number: number,
      title: string,
      category: string,
      accent: AccentKey,
      source: string,
      subpages: Array<Record<string, unknown>>,
      shortcuts: FastextShortcut[] = DEFAULT_SHORTCUTS
    ) => ({
      number,
      title,
      category,
      accent,
      updatedAt: updatedLabel,
      source,
      isLive: true,
      subpages,
      shortcuts,
    });

    // 100 — Indice Generale
    if (top.length > 0) {
      pages.push(
        makePage(100, 'Indice Generale', 'Copertina', 'amber', top[0].source, [
          {
            number: 1,
            total: 1,
            heading: 'Copertina',
            blocks: [
              { type: 'kicker', text: 'Edizione del giorno' },
              { type: 'headline', text: top[0].title, size: 'lg' },
              { type: 'lead', text: top[0].description },
              { type: 'divider' },
              {
                type: 'index',
                title: 'Indice Televideo',
                items: [
                  { page: 101, label: "Ultim'Ora", detail: 'Flash in diretta', accent: 'red' },
                  { page: 102, label: '24 Ore', detail: 'Brevi RaiNews', accent: 'amber' },
                  { page: 103, label: 'Prima Pagina', detail: 'Fatti principali', accent: 'amber' },
                  { page: 120, label: 'Politica', detail: 'Parlamento e Governo', accent: 'neutral' },
                  { page: 130, label: 'Economia', detail: 'Lavoro, fisco e imprese', accent: 'blue' },
                  { page: 140, label: "Dall'Italia", detail: 'Cronaca nazionale', accent: 'red' },
                  { page: 150, label: 'Dal Mondo', detail: 'Esteri · 155 UE', accent: 'blue' },
                  { page: 160, label: 'Cultura & Cinema', detail: '161 Cinema · 162 Libri', accent: 'neutral' },
                  { page: 170, label: 'Scienza & Salute', detail: '171 Ambiente · 172 Salute', accent: 'cyan' },
                  { page: 200, label: 'Sport', detail: 'Calcio, 203 Serie A, Coppe', accent: 'green' },
                  { page: 300, label: 'Borsa & Crypto', detail: 'BCE · 302 Criptovalute', accent: 'blue' },
                  { page: 320, label: 'Regioni', detail: 'Tutte le 20 regioni live', accent: 'green' },
                  { page: 500, label: 'Programmi TV', detail: '24 reti Rai & Mediaset', accent: 'neutral' },
                  { page: 576, label: 'Oroscopo', detail: 'I 12 segni di oggi', accent: 'cyan' },
                  { page: 640, label: 'Viabilità', detail: 'Traffico e mobilità', accent: 'amber' },
                  { page: 700, label: 'Meteo & Aria', detail: '706 Mari · 707 Aria', accent: 'amber' },
                  { page: 777, label: 'Sottotitoli', detail: 'Guida e accessibilità', accent: 'cyan' },
                  { page: 799, label: 'Indice A–Z', detail: 'Tutte le pagine live', accent: 'amber' },
                  { page: 800, label: 'Preferiti', detail: 'Le tue pagine salvate', accent: 'amber' },
                ],
              },
            ],
          },
        ])
      );
      pages.push(
        makePage(103, 'Prima Pagina', 'Attualità', 'amber', top[0].source, buildNewsSubpages(top.slice(0, 6), 'Prima Pagina', 3))
      );
    }

    // Core RSS sections (101, 102, 120-174, 201, 260)
    for (const def of CORE_RSS_FEEDS) {
      const items = rssMap.get(def.key) || [];
      if (items.length === 0) continue;
      const shortcuts =
        def.pageNumber === 101
          ? [
              { color: 'red' as const, label: 'Indice', page: 100 },
              { color: 'green' as const, label: 'Sport', page: 200 },
              { color: 'yellow' as const, label: 'Italia', page: 140 },
              { color: 'blue' as const, label: 'Mondo', page: 150 },
            ]
          : def.pageNumber === 201 || def.pageNumber === 260
            ? SPORT_SHORTCUTS
            : DEFAULT_SHORTCUTS;
      pages.push(
        makePage(def.pageNumber, def.title, def.category, def.accent, items[0].source, buildNewsSubpages(items, def.kicker, def.perPage ?? 3), shortcuts)
      );
    }

    // 301 Mercati & Finanza (reuses economia RSS)
    const economiaItems = rssMap.get('economia') || [];
    if (economiaItems.length > 0) {
      pages.push(makePage(301, 'Mercati & Finanza', 'Finanza', 'blue', economiaItems[0].source, buildNewsSubpages(economiaItems, 'Notizie Mercati e Finanza', 3)));
    }

    // 200 Sport Indice
    const serieAStandings = leagueMap.get('ita.1');
    if (calcio.length > 0 || (serieAStandings?.rows.length ?? 0) > 0) {
      const lead = calcio[0];
      pages.push(
        makePage(200, 'Sport Indice', 'Sport', 'green', lead?.source || 'Ray D Sport', [
          {
            number: 1,
            total: 1,
            heading: 'Copertina Sport',
            blocks: [
              { type: 'kicker', text: 'In primo piano · Sport' },
              { type: 'headline', text: lead?.title || 'Serie A, coppe europee e campionati esteri', size: 'lg' },
              ...(lead ? [{ type: 'lead', text: lead.description }] : []),
              { type: 'divider' },
              {
                type: 'index',
                title: 'Sommario Sport',
                items: [
                  { page: 201, label: 'Calcio News', detail: 'Ultime notizie Serie A', accent: 'green' },
                  { page: 202, label: 'Serie A · Risultati', detail: 'Giornata e tabellini', accent: 'green' },
                  { page: 203, label: 'Serie A · Classifica', detail: 'Tutte e 20 le squadre', accent: 'amber' },
                  { page: 204, label: 'Serie A · Calendario', detail: 'Prossime partite e orari', accent: 'green' },
                  { page: 205, label: 'Serie B · Classifica', detail: 'Campionato cadetto', accent: 'green' },
                  { page: 206, label: 'Champions League', detail: 'Fase campionato UEFA', accent: 'blue' },
                  { page: 207, label: 'Europa League', detail: 'Fase campionato UEFA', accent: 'amber' },
                  { page: 208, label: 'Conference League', detail: 'Fase campionato UEFA', accent: 'green' },
                  { page: 209, label: 'Coppa Italia', detail: 'Risultati e tabellino', accent: 'green' },
                  { page: 210, label: 'Premier League', detail: 'Campionato inglese', accent: 'blue' },
                  { page: 211, label: 'LaLiga Spagna', detail: 'Campionato spagnolo', accent: 'red' },
                  { page: 212, label: 'Bundesliga', detail: 'Campionato tedesco', accent: 'red' },
                  { page: 213, label: 'Ligue 1 Francia', detail: 'Campionato francese', accent: 'blue' },
                  { page: 260, label: 'Altri Sport', detail: 'News sport vari', accent: 'green' },
                  { page: 261, label: 'Formula 1', detail: 'Classifiche Piloti & Team', accent: 'red' },
                  { page: 262, label: 'NBA Basket', detail: 'Conference Est & Ovest', accent: 'amber' },
                ],
              },
            ],
          },
        ], SPORT_SHORTCUTS)
      );
    }

    // 202 & 204 Serie A Risultati / Calendario (giornate complete via ESPN calendar)
    const serieARecent = serieAScoreboard.recent;
    const serieAUpcoming = serieAScoreboard.upcoming;
    const serieANext = serieAScoreboard.next;
    if (serieARecent.length > 0 || serieAUpcoming.length > 0) {
      const resSubs: Array<Record<string, unknown>> = [];
      if (serieARecent.length > 0) {
        resSubs.push({
          number: resSubs.length + 1,
          total: 2,
          heading: 'Ultimi risultati',
          blocks: [
            { type: 'kicker', text: 'Serie A · Ultima giornata giocata' },
            { type: 'headline', text: 'Risultati completi della giornata', size: 'md' },
            {
              type: 'data-table',
              headers: ['Incontro', 'Stato / Data', 'Ris.'],
              rows: serieARecent.map((m) => ({
                col1: `${m.home} - ${m.away}`,
                col2: m.status,
                col3: m.score,
                highlight: m.isLiveOrFinal,
              })),
            },
          ],
        });
      }
      if (serieAUpcoming.length > 0) {
        resSubs.push({
          number: resSubs.length + 1,
          total: 2,
          heading: 'Prossima giornata',
          blocks: [
            { type: 'kicker', text: 'Serie A · Prossimo turno completo' },
            { type: 'headline', text: `Tutte le ${serieAUpcoming.length} partite in programma`, size: 'md' },
            {
              type: 'data-table',
              headers: ['Incontro', 'Data / Ora', 'Ris.'],
              rows: serieAUpcoming.map((m) => ({
                col1: `${m.home} - ${m.away}`,
                col2: m.status,
                col3: m.score,
                highlight: m.isLiveOrFinal,
              })),
            },
          ],
        });
      }
      resSubs.forEach((s, i) => {
        s.number = i + 1;
        s.total = resSubs.length;
      });
      pages.push(makePage(202, 'Serie A · Risultati', 'Calcio', 'green', 'ESPN / Serie A', resSubs, SPORT_SHORTCUTS));

      const calSubs: Array<Record<string, unknown>> = [];
      if (serieAUpcoming.length > 0) {
        calSubs.push({
          number: 1,
          total: serieANext.length > 0 ? 2 : 1,
          heading: 'Prossimo turno',
          blocks: [
            { type: 'kicker', text: 'Serie A · Orari italiani' },
            { type: 'headline', text: `Prossima giornata (${serieAUpcoming.length} partite)`, size: 'md' },
            {
              type: 'data-table',
              headers: ['Partita', 'Data / Ora', 'Esito'],
              rows: serieAUpcoming.map((m) => ({
                col1: `${m.home} - ${m.away}`,
                col2: m.dateLabel,
                col3: m.isLiveOrFinal ? m.score : 'Prog.',
                highlight: m.isLiveOrFinal,
              })),
            },
          ],
        });
      }
      if (serieANext.length > 0) {
        calSubs.push({
          number: calSubs.length + 1,
          total: calSubs.length + 1,
          heading: 'Turno successivo',
          blocks: [
            { type: 'kicker', text: 'Serie A · Turno successivo' },
            { type: 'headline', text: `Prossime gare (${serieANext.length} partite)`, size: 'md' },
            {
              type: 'data-table',
              headers: ['Partita', 'Data / Ora', 'Esito'],
              rows: serieANext.map((m) => ({
                col1: `${m.home} - ${m.away}`,
                col2: m.dateLabel,
                col3: m.isLiveOrFinal ? m.score : 'Prog.',
                highlight: m.isLiveOrFinal,
              })),
            },
          ],
        });
      }
      calSubs.forEach((s, i) => {
        s.number = i + 1;
        s.total = calSubs.length;
      });
      if (calSubs.length > 0) {
        pages.push(makePage(204, 'Serie A · Calendario', 'Calcio', 'green', 'ESPN / Serie A', calSubs, SPORT_SHORTCUTS));
      }
    }

    // All 9 Soccer Standings (203, 205-208, 210-213)
    for (const def of SOCCER_LEAGUES) {
      const data = leagueMap.get(def.slug);
      if (!data || data.rows.length === 0) continue;
      pages.push(
        makePage(
          def.pageNumber,
          def.title,
          'Calcio',
          def.accent,
          `ESPN / ${def.kicker}`,
          buildStandingsSubpages(`${def.kicker} ${data.season}`.trim(), def.headline, data.rows, def.note, def.chunkSize, def.limit),
          def.pageNumber === 203
            ? [
                { color: 'red', label: 'Risultati', page: 202 },
                { color: 'green', label: 'Calendario', page: 204 },
                { color: 'yellow', label: 'Serie B', page: 205 },
                { color: 'blue', label: 'Champions', page: 206 },
              ]
            : SPORT_SHORTCUTS
        )
      );
    }

    // 209 Coppa Italia
    const coppaRows = [...coppaItalia.recent, ...coppaItalia.upcoming];
    if (coppaRows.length > 0) {
      const seenCoppa = new Set<string>();
      const uniqueCoppa = coppaRows.filter((m) => {
        const k = `${m.home}-${m.away}-${m.dateLabel}`;
        if (seenCoppa.has(k)) return false;
        seenCoppa.add(k);
        return true;
      });
      pages.push(
        makePage(209, 'Coppa Italia', 'Calcio', 'green', 'ESPN / Coppa Italia', [
          {
            number: 1,
            total: 1,
            heading: 'Coppa Italia',
            blocks: [
              { type: 'kicker', text: 'Coppa Italia · Pagina 209' },
              { type: 'headline', text: 'Risultati e incontri di Coppa Italia', size: 'md' },
              {
                type: 'data-table',
                headers: ['Incontro', 'Stato / Data', 'Ris.'],
                rows: uniqueCoppa.map((m) => ({
                  col1: `${m.home} - ${m.away}`,
                  col2: m.status,
                  col3: m.score,
                  highlight: m.isLiveOrFinal,
                })),
              },
            ],
          },
        ], SPORT_SHORTCUTS)
      );
    }

    // 261 Formula 1 (Piloti & Costruttori)
    if (f1.drivers.length > 0 || f1.constructors.length > 0) {
      const f1Subs: Array<Record<string, unknown>> = [];
      if (f1.drivers.length > 0) {
        f1Subs.push({
          number: 1,
          total: f1.constructors.length > 0 ? 2 : 1,
          heading: 'Piloti',
          blocks: [
            { type: 'kicker', text: 'Formula 1 · Classifica Piloti' },
            { type: 'headline', text: 'Mondiale Piloti Formula 1', size: 'md' },
            {
              type: 'data-table',
              headers: ['Pos.', 'Pilota', 'PT'],
              rows: f1.drivers.slice(0, 12).map((d) => ({
                col1: `${d.rank}.`,
                col2: d.name,
                col3: String(d.points),
                highlight: d.rank <= 3,
              })),
            },
          ],
        });
      }
      if (f1.constructors.length > 0) {
        f1Subs.push({
          number: f1Subs.length + 1,
          total: f1Subs.length + 1,
          heading: 'Costruttori',
          blocks: [
            { type: 'kicker', text: 'Formula 1 · Classifica Costruttori' },
            { type: 'headline', text: 'Mondiale Costruttori Formula 1', size: 'md' },
            {
              type: 'data-table',
              headers: ['Pos.', 'Scuderia', 'PT'],
              rows: f1.constructors.slice(0, 12).map((c) => ({
                col1: `${c.rank}.`,
                col2: c.name,
                col3: String(c.points),
                highlight: c.rank <= 3,
              })),
            },
          ],
        });
      }
      pages.push(makePage(261, 'Formula 1', 'Motori', 'red', 'ESPN / F1', f1Subs, SPORT_SHORTCUTS));
    }

    // 262 NBA Basket (Est & Ovest)
    if (nba.east.length > 0 || nba.west.length > 0) {
      pages.push(
        makePage(262, 'NBA Basket', 'Basket', 'amber', 'ESPN / NBA', [
          {
            number: 1,
            total: 2,
            heading: 'East',
            blocks: [
              { type: 'kicker', text: 'NBA · Eastern Conference' },
              { type: 'headline', text: 'Classifica Eastern Conference', size: 'md' },
              {
                type: 'data-table',
                headers: ['Squadra', 'V-P', 'PCT'],
                rows: nba.east.slice(0, 12).map((t) => ({
                  col1: `${t.rank}. ${t.team}`,
                  col2: `${t.wins}-${t.losses}`,
                  col3: t.pct,
                  highlight: t.rank <= 6,
                })),
              },
            ],
          },
          {
            number: 2,
            total: 2,
            heading: 'West',
            blocks: [
              { type: 'kicker', text: 'NBA · Western Conference' },
              { type: 'headline', text: 'Classifica Western Conference', size: 'md' },
              {
                type: 'data-table',
                headers: ['Squadra', 'V-P', 'PCT'],
                rows: nba.west.slice(0, 12).map((t) => ({
                  col1: `${t.rank}. ${t.team}`,
                  col2: `${t.wins}-${t.losses}`,
                  col3: t.pct,
                  highlight: t.rank <= 6,
                })),
              },
            ],
          },
        ], SPORT_SHORTCUTS)
      );
    }

    // 300 Borsa & Valute BCE
    if (currencies.rates.length > 0) {
      pages.push(
        makePage(300, 'Borsa & Valute', 'Finanza', 'blue', 'BCE Frankfurter', [
          {
            number: 1,
            total: 1,
            heading: 'Cambi BCE',
            blocks: [
              { type: 'kicker', text: 'Borsa e Valute · Base Euro' },
              { type: 'headline', text: 'Tassi di cambio ufficiali BCE', size: 'md' },
              { type: 'currency-table', date: currencies.date || updatedLabel, rates: currencies.rates },
            ],
          },
        ], [
          { color: 'red', label: 'Indice', page: 100 },
          { color: 'green', label: 'Economia', page: 130 },
          { color: 'yellow', label: 'Crypto', page: 302 },
          { color: 'blue', label: 'Meteo', page: 700 },
        ])
      );
    }

    // 302 Criptovalute Live (CoinGecko)
    if (crypto.length > 0) {
      pages.push(
        makePage(302, 'Criptovalute', 'Finanza', 'blue', 'CoinGecko Live', [
          {
            number: 1,
            total: 1,
            heading: 'Crypto EUR',
            blocks: [
              { type: 'kicker', text: 'Mercati Digitali · Quotazioni in Euro' },
              { type: 'headline', text: 'Principali criptovalute in tempo reale', size: 'md' },
              {
                type: 'data-table',
                headers: ['Asset', 'Prezzo EUR', '24h'],
                rows: crypto.map((c) => ({
                  col1: `${c.symbol} · ${c.name}`,
                  col2: c.priceEur,
                  col3: c.change24h,
                  highlight: c.isPositive,
                })),
              },
              { type: 'divider' },
              { type: 'note', label: 'Valute BCE', text: 'Vai a pagina 300 per i tassi di cambio ufficiali EUR.', linkPage: 300 },
            ],
          },
        ], DEFAULT_SHORTCUTS)
      );
    }

    // 320 Indice Regioni + 321-330
    const activeRegions = REGIONAL_RSS_FEEDS.filter((r) => (rssMap.get(r.key) || []).length > 0);
    if (activeRegions.length > 0) {
      pages.push(
        makePage(320, 'Regioni Indice', 'Regioni', 'green', 'ANSA Regioni', [
          {
            number: 1,
            total: 1,
            heading: 'Cronaca Regionale',
            blocks: [
              { type: 'kicker', text: 'Cronaca dalle Regioni · Pagina 320' },
              { type: 'headline', text: 'Notizie locali aggiornate automaticamente', size: 'md' },
              {
                type: 'index',
                title: 'Seleziona la tua regione',
                items: activeRegions.map((r) => ({
                  page: r.pageNumber,
                  label: r.title,
                  detail: r.source,
                  accent: r.accent,
                })),
              },
            ],
          },
        ], REGION_SHORTCUTS)
      );
      for (const def of activeRegions) {
        const items = rssMap.get(def.key) || [];
        pages.push(
          makePage(def.pageNumber, def.title, def.category, def.accent, items[0].source, buildNewsSubpages(items, def.kicker, def.perPage ?? 3), REGION_SHORTCUTS)
        );
      }
    }

    // 500 Programmi TV Indice + 24 canali Rai/Mediaset + 515 + 576
    pages.push(
      makePage(500, 'Programmi TV', 'Palinsesti', 'neutral', 'RaiPlay / Mediaset', [
        {
          number: 1,
          total: 2,
          heading: 'Rai (1/2)',
          blocks: [
            { type: 'kicker', text: 'Guida TV & Spettacolo · Reti Rai' },
            { type: 'headline', text: 'Palinsesti orari di oggi · Canali Rai', size: 'md' },
            {
              type: 'index',
              title: 'Reti Rai e rubriche',
              items: [
                ...RAI_CHANNELS.map((ch) => ({
                  page: ch.pageNumber,
                  label: ch.channelKey,
                  detail: 'Palinsesto di oggi',
                  accent: ch.accent,
                })),
                { page: 515, label: 'In onda ora', detail: 'Tutti i canali Rai live', accent: 'red' },
                { page: 576, label: 'Oroscopo del giorno', detail: 'Tutti e 12 i segni', accent: 'cyan' },
              ],
            },
          ],
        },
        {
          number: 2,
          total: 2,
          heading: 'Mediaset (2/2)',
          blocks: [
            { type: 'kicker', text: 'Guida TV & Spettacolo · Reti Mediaset' },
            { type: 'headline', text: 'Palinsesti orari di oggi · Mediaset', size: 'md' },
            {
              type: 'index',
              title: 'Tutte le 12 reti Mediaset',
              items: MEDIASET_CHANNELS.map((ch) => ({
                page: ch.pageNumber,
                label: ch.title.replace(' · TV', ''),
                detail: 'Palinsesto Mediaset',
                accent: ch.accent,
              })),
            },
          ],
        },
      ], TV_SHORTCUTS)
    );

    for (const ch of RAI_CHANNELS) {
      const rows = raiTvMap.get(ch.pageNumber) || [];
      if (rows.length > 0) {
        pages.push(makePage(ch.pageNumber, ch.title, 'Palinsesto', ch.accent, 'RaiPlay', buildTvChannelSubpages(ch.pageNumber, ch.channelKey, rows), TV_SHORTCUTS));
      }
    }
    for (const ch of MEDIASET_CHANNELS) {
      const rows = mediasetTvMap.get(ch.pageNumber) || [];
      if (rows.length > 0) {
        const label = ch.title.replace(' · TV', '');
        pages.push(makePage(ch.pageNumber, ch.title, 'Palinsesto', ch.accent, 'Mediaset EPG', buildTvChannelSubpages(ch.pageNumber, label, rows), TV_SHORTCUTS));
      }
    }
    if (raiOnAir.length > 0) {
      pages.push(
        makePage(515, 'In onda ora', 'Palinsesto', 'red', 'RaiPlay Live', [
          {
            number: 1,
            total: 1,
            heading: 'In onda',
            blocks: [
              { type: 'kicker', text: 'In onda adesso · Canali Rai' },
              { type: 'headline', text: 'Programmazione live in questo momento', size: 'md' },
              {
                type: 'data-table',
                headers: ['Rete', 'In onda ora', 'Ora'],
                rows: raiOnAir.map((row) => ({
                  col1: row.channel,
                  col2: truncateLabel(row.current, 26),
                  col3: row.hour,
                  highlight: ['Rai 1', 'Rai 2', 'Rai 3'].includes(row.channel),
                })),
              },
            ],
          },
        ], TV_SHORTCUTS)
      );
    }
    if (horoscope.length > 0) {
      pages.push(
        makePage(576, 'Oroscopo', 'Rubriche', 'cyan', 'Il Messaggero', buildHoroscopeSubpages(horoscope, updatedLabel), [
          { color: 'red', label: 'Prog. TV', page: 500 },
          { color: 'green', label: 'Rai 1', page: 501 },
          { color: 'yellow', label: 'Meteo', page: 700 },
          { color: 'blue', label: 'Indice', page: 100 },
        ])
      );
    }

    // 700-703 Meteo Italia + 706 Meteo Mari
    if (weather.length > 0) {
      const nord = weather.filter((w) => w.area === 'Nord');
      const centro = weather.filter((w) => w.area === 'Centro');
      const sud = weather.filter((w) => w.area === 'Sud');
      pages.push(
        makePage(700, 'Meteo Italia', 'Previsioni', 'amber', 'Open-Meteo', [
          {
            number: 1,
            total: 2,
            heading: 'Nord & Centro',
            blocks: [
              { type: 'kicker', text: 'Meteo Italia · Nord e Centro' },
              { type: 'headline', text: 'Temperature e condizioni in tempo reale', size: 'md' },
              { type: 'weather-table', updatedAt: updatedLabel, cities: [...nord, ...centro] },
            ],
          },
          {
            number: 2,
            total: 2,
            heading: 'Sud & Isole',
            blocks: [
              { type: 'kicker', text: 'Meteo Italia · Sud e Isole' },
              { type: 'headline', text: 'Situazione su Mezzogiorno e Isole', size: 'md' },
              { type: 'weather-table', updatedAt: updatedLabel, cities: sud },
            ],
          },
        ], METEO_SHORTCUTS)
      );
      pages.push(makePage(701, 'Meteo Nord', 'Previsioni', 'amber', 'Open-Meteo', [{ number: 1, total: 1, heading: 'Nord', blocks: [{ type: 'kicker', text: 'Meteo Nord Italia · Pagina 701' }, { type: 'headline', text: 'Previsioni città del Nord', size: 'md' }, { type: 'weather-table', updatedAt: updatedLabel, cities: nord }] }], METEO_SHORTCUTS));
      pages.push(makePage(702, 'Meteo Centro', 'Previsioni', 'amber', 'Open-Meteo', [{ number: 1, total: 1, heading: 'Centro', blocks: [{ type: 'kicker', text: 'Meteo Centro Italia · Pagina 702' }, { type: 'headline', text: 'Previsioni città del Centro', size: 'md' }, { type: 'weather-table', updatedAt: updatedLabel, cities: centro }] }], METEO_SHORTCUTS));
      pages.push(makePage(703, 'Meteo Sud & Isole', 'Previsioni', 'amber', 'Open-Meteo', [{ number: 1, total: 1, heading: 'Sud', blocks: [{ type: 'kicker', text: 'Meteo Sud e Isole · Pagina 703' }, { type: 'headline', text: 'Previsioni Mezzogiorno e Isole', size: 'md' }, { type: 'weather-table', updatedAt: updatedLabel, cities: sud }] }], METEO_SHORTCUTS));
    }

    if (marine.length > 0) {
      pages.push(
        makePage(706, 'Meteo Mari', 'Previsioni', 'cyan', 'Open-Meteo Marine', [
          {
            number: 1,
            total: 1,
            heading: 'Stato dei mari',
            blocks: [
              { type: 'kicker', text: 'Meteo Mari Italiani · Pagina 706' },
              { type: 'headline', text: 'Altezza onde e stato dei bacini', size: 'md' },
              {
                type: 'data-table',
                headers: ['Bacino', 'Stato / Periodo', 'Onda'],
                rows: marine.map((m) => ({
                  col1: m.sea,
                  col2: `${m.state} · ${m.periodS}s`,
                  col3: `${m.heightM.toFixed(2)}m`,
                  highlight: m.heightM >= 1.25,
                })),
              },
            ],
          },
        ], METEO_SHORTCUTS)
      );
    }

    if (airQuality.length > 0) {
      pages.push(
        makePage(707, "Qualità dell'Aria", 'Ambiente', 'green', 'Open-Meteo Air', [
          {
            number: 1,
            total: 1,
            heading: 'Indice AQI',
            blocks: [
              { type: 'kicker', text: "Qualità dell'Aria · Pagina 707" },
              { type: 'headline', text: 'Indice AQI europeo e polveri sottili', size: 'md' },
              {
                type: 'data-table',
                headers: ['Città', 'PM10 / PM2.5', 'AQI'],
                rows: airQuality.map((a) => ({
                  col1: a.city,
                  col2: `${a.pm10} / ${a.pm25} µg`,
                  col3: `${a.aqi} ${a.state}`,
                  highlight: a.aqi > 60,
                })),
              },
            ],
          },
        ], METEO_SHORTCUTS)
      );
    }

    pages.sort((a, b) => Number(a.number) - Number(b.number));

    const data = {
      fetchedAt: now.toISOString(),
      editionLabel: updatedLabel,
      liveSources,
      pages,
    };

    const signature = computeSignature(pages);
    cachedPayload = { timestamp: Date.now(), signature, data };

    if (forceRefresh || (previousSig && previousSig !== signature)) {
      broadcastUpdate(data, signature);
    }

    return data;
  })();

  try {
    return await inFlightBuild;
  } finally {
    inFlightBuild = null;
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'ray-d-televideo' });
  });

  app.get('/api/televideo', async (req, res) => {
    try {
      const force = req.query.refresh === '1';
      const payload = await buildLivePayload(force);
      res.setHeader('Cache-Control', 'no-cache');
      res.json(payload);
    } catch {
      res.status(503).json({
        fetchedAt: new Date().toISOString(),
        editionLabel: formatItalianDateTime(new Date()),
        liveSources: [],
        pages: [],
      });
    }
  });

  app.get('/api/televideo/stream', async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    sseClients.add(res);

    try {
      const payload = await buildLivePayload(false);
      const sig = cachedPayload?.signature || computeSignature(payload.pages);
      res.write(`event: snapshot\ndata: ${JSON.stringify({ ...payload, signature: sig })}\n\n`);
    } catch {
      res.write(': initial-fetch-error\n\n');
    }

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  setInterval(() => {
    if (sseClients.size > 0) {
      void buildLivePayload(false).catch(() => {});
    }
  }, CACHE_TTL_MS);

  if (!isProd) {
    process.env.DISABLE_HMR = process.env.DISABLE_HMR ?? 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });

    // Prevent Vite 8's /@vite/client from opening a failing HMR WebSocket
    // behind proxies where HMR is disabled.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) return next();
        const patched = result.code
          .replace(
            /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^)]*\)/g,
            'createConnection: () => ({ addEventListener() {}, removeEventListener() {}, send() {}, close() {}, readyState: 1, OPEN: 1 })'
          )
          .replace(
            'const socket = new WebSocket(socketUrl, "vite-ping");',
            'return Promise.resolve(false); const socket = { readyState: 3 };'
          );
        res.setHeader('Content-Type', 'application/javascript');
        res.setHeader('Cache-Control', 'no-store');
        res.send(patched);
      } catch {
        next();
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ray D Televideo listening on http://localhost:${PORT}`);
  });
}

startServer();
