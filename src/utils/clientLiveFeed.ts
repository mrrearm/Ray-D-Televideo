import {
  AccentKey,
  CurrencyRow,
  FastextShortcut,
  TeletextPage,
  TeletextSubpage,
  TelevideoPayload,
  WeatherCityRow,
} from '../types/televideo';

interface RssItem {
  title: string;
  description: string;
  pubDate: string;
  link: string;
  source: string;
  timeFormatted: string;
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

const ITALIAN_CITIES: Array<{ city: string; area: 'Nord' | 'Centro' | 'Sud'; lat: number; lon: number }> = [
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

const WMO_LABELS: Record<number, string> = {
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
  71: 'Neve debole',
  73: 'Neve moderata',
  75: 'Neve intensa',
  80: 'Rovesci deboli',
  81: 'Rovesci',
  82: 'Rovesci forti',
  95: 'Temporale',
};

const TEAM_NAME_MAP: Record<string, string> = {
  'Inter Milan': 'Inter',
  'AC Milan': 'Milan',
  'AS Roma': 'Roma',
  'SSC Napoli': 'Napoli',
  'Hellas Verona': 'Verona',
  'Bayer Leverkusen': 'Leverkusen',
  'Paris Saint-Germain': 'PSG',
  'Bayern Munich': 'Bayern',
  'Manchester City': 'Man City',
  'Manchester United': 'Man Utd',
  'Atletico Madrid': 'Atletico',
  'Borussia Dortmund': 'Dortmund',
};

const RSS_FEEDS: Record<string, { url: string; source: string }> = {
  top: { url: 'https://www.ansa.it/sito/notizie/topnews/topnews_rss.xml', source: 'ANSA' },
  politica: { url: 'https://www.ansa.it/sito/notizie/politica/politica_rss.xml', source: 'ANSA' },
  esteri: { url: 'https://www.ansa.it/sito/notizie/mondo/mondo_rss.xml', source: 'ANSA' },
  cronaca: { url: 'https://www.ansa.it/sito/notizie/cronaca/cronaca_rss.xml', source: 'ANSA' },
  economia: { url: 'https://www.ansa.it/sito/notizie/economia/economia_rss.xml', source: 'ANSA' },
  sport: { url: 'https://www.ansa.it/sito/notizie/sport/sport_rss.xml', source: 'ANSA' },
  calcio: { url: 'https://www.ansa.it/sito/notizie/sport/calcio/calcio_rss.xml', source: 'ANSA' },
  cultura: { url: 'https://www.ansa.it/sito/notizie/cultura/cultura_rss.xml', source: 'ANSA' },
  scienza: { url: 'https://www.ansa.it/sito/notizie/tecnologia/tecnologia_rss.xml', source: 'ANSA' },
  ambiente: { url: 'https://www.ansa.it/canale_ambiente/notizie/ambiente_rss.xml', source: 'ANSA' },
  raiTop: { url: 'https://www.rainews.it/rss/tutti', source: 'RaiNews' },
};

const DEFAULT_SHORTCUTS: FastextShortcut[] = [
  { color: 'red', label: "Ultim'Ora", page: 101 },
  { color: 'green', label: 'Sport', page: 200 },
  { color: 'yellow', label: 'Meteo', page: 700 },
  { color: 'blue', label: 'Borsa', page: 300 },
];

const SPORT_SHORTCUTS: FastextShortcut[] = [
  { color: 'red', label: 'Calcio', page: 201 },
  { color: 'green', label: 'Classifica', page: 203 },
  { color: 'yellow', label: 'Risultati', page: 202 },
  { color: 'blue', label: 'Altri', page: 260 },
];

function cleanTeamName(raw: string): string {
  return TEAM_NAME_MAP[raw] || raw;
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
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

async function fetchRssViaCors(feedKey: keyof typeof RSS_FEEDS, limit = 8): Promise<RssItem[]> {
  const feed = RSS_FEEDS[feedKey];
  try {
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
    const res = await fetch(apiUrl, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const json = (await res.json()) as {
        status?: string;
        items?: Array<{ title?: string; description?: string; pubDate?: string; link?: string }>;
      };
      if (json.status === 'ok' && Array.isArray(json.items) && json.items.length > 0) {
        return json.items.slice(0, limit).map((it) => ({
          title: stripHtml(it.title || ''),
          description:
            stripHtml(it.description || '').slice(0, 240) ||
            'Leggi gli aggiornamenti nella sezione dedicata di Ray D Televideo.',
          pubDate: it.pubDate || '',
          link: it.link || '',
          source: feed.source,
          timeFormatted: it.pubDate ? formatItalianTime(it.pubDate) : '--:--',
        })).filter((it) => Boolean(it.title));
      }
    }
  } catch {
    // fallback below
  }

  try {
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(feed.url)}`;
    const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    const nodes = Array.from(doc.querySelectorAll('item')).slice(0, limit);
    return nodes
      .map((node) => {
        const title = stripHtml(node.querySelector('title')?.textContent || '');
        const desc = stripHtml(node.querySelector('description')?.textContent || '').slice(0, 240);
        const pubDate = node.querySelector('pubDate')?.textContent || '';
        const link = node.querySelector('link')?.textContent || '';
        return {
          title,
          description: desc || 'Leggi gli aggiornamenti nella sezione dedicata di Ray D Televideo.',
          pubDate,
          link,
          source: feed.source,
          timeFormatted: pubDate ? formatItalianTime(pubDate) : '--:--',
        };
      })
      .filter((it) => Boolean(it.title));
  } catch {
    return [];
  }
}

async function fetchWeatherDirect(): Promise<WeatherCityRow[]> {
  try {
    const lats = ITALIAN_CITIES.map((c) => c.lat).join(',');
    const lons = ITALIAN_CITIES.map((c) => c.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Europe%2FRome&forecast_days=1`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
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

async function fetchCurrenciesDirect(): Promise<{ date: string; rates: CurrencyRow[] }> {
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
  const endpoints = [
    'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF,JPY,CAD,SEK,AUD,CNY',
    'https://api.frankfurter.app/latest?from=EUR&to=USD,GBP,CHF,JPY,CAD,SEK,AUD,CNY',
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
      if (!res.ok) continue;
      const data = (await res.json()) as { date?: string; rates?: Record<string, number> };
      if (!data.rates) continue;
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
      continue;
    }
  }
  return { date: '', rates: [] };
}

async function fetchSoccerStandingsDirect(leagueSlug: string): Promise<{ season: string; rows: StandingRow[] }> {
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/v2/sports/soccer/${leagueSlug}/standings`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return { season: '', rows: [] };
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

    return { season: child?.abbreviation || '', rows };
  } catch {
    return { season: '', rows: [] };
  }
}

async function fetchSoccerScoreboardDirect(leagueSlug: string): Promise<MatchRow[]> {
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueSlug}/scoreboard`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      events?: Array<{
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
    };
    return (data.events || []).map((ev) => {
      const comps = ev.competitions?.[0]?.competitors || [];
      const home = comps.find((c) => c.homeAway === 'home') || comps[0];
      const away = comps.find((c) => c.homeAway === 'away') || comps[1];
      const state = ev.status?.type?.state || 'pre';
      const isLiveOrFinal = state === 'in' || state === 'post';
      return {
        dateLabel: formatItalianMatchDate(ev.date || ''),
        home: cleanTeamName(home?.team?.shortDisplayName || home?.team?.name || 'Casa'),
        away: cleanTeamName(away?.team?.shortDisplayName || away?.team?.name || 'Ospite'),
        score: isLiveOrFinal ? `${home?.score ?? 0}-${away?.score ?? 0}` : 'vs',
        status:
          state === 'post'
            ? 'Finale'
            : state === 'in'
              ? ev.status?.type?.shortDetail || 'In corso'
              : formatItalianMatchDate(ev.date || ''),
        isLiveOrFinal,
      };
    });
  } catch {
    return [];
  }
}

function buildNewsSubpages(items: RssItem[], leadKicker: string, perPage = 3): TeletextSubpage[] {
  const chunks: RssItem[][] = [];
  for (let i = 0; i < items.length; i += perPage) {
    chunks.push(items.slice(i, i + perPage));
  }
  const total = Math.max(chunks.length, 1);

  return chunks.map((chunk, index) => {
    const blocks: TeletextSubpage['blocks'] = [];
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
): TeletextSubpage[] {
  const sliced = rows.slice(0, limit);
  const chunks: StandingRow[][] = [];
  for (let i = 0; i < sliced.length; i += chunkSize) {
    chunks.push(sliced.slice(i, i + chunkSize));
  }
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
            { type: 'divider' as const },
            { type: 'note' as const, label: 'Aggiornamento', text: noteText },
          ]
        : []),
    ],
  }));
}

function computeClientSignature(pages: TeletextPage[]): string {
  return pages
    .map((p) => {
      const firstBlock = p.subpages[0]?.blocks.find(
        (b) =>
          b.type === 'headline' ||
          b.type === 'weather-table' ||
          b.type === 'currency-table' ||
          b.type === 'data-table'
      );
      const key = firstBlock
        ? firstBlock.type === 'headline'
          ? firstBlock.text
          : JSON.stringify(firstBlock).slice(0, 120)
        : '';
      return `${p.number}:${key}`;
    })
    .join('|');
}

export async function buildClientLivePayload(): Promise<TelevideoPayload> {
  const [
    topRaw,
    politica,
    esteri,
    cronaca,
    economia,
    sport,
    calcio,
    cultura,
    scienza,
    ambiente,
    raiTop,
    weather,
    currencies,
    serieAStandings,
    serieAScoreboard,
    serieBStandings,
    championsStandings,
  ] = await Promise.all([
    fetchRssViaCors('top', 10),
    fetchRssViaCors('politica', 6),
    fetchRssViaCors('esteri', 6),
    fetchRssViaCors('cronaca', 6),
    fetchRssViaCors('economia', 6),
    fetchRssViaCors('sport', 6),
    fetchRssViaCors('calcio', 6),
    fetchRssViaCors('cultura', 6),
    fetchRssViaCors('scienza', 6),
    fetchRssViaCors('ambiente', 6),
    fetchRssViaCors('raiTop', 8),
    fetchWeatherDirect(),
    fetchCurrenciesDirect(),
    fetchSoccerStandingsDirect('ita.1'),
    fetchSoccerScoreboardDirect('ita.1'),
    fetchSoccerStandingsDirect('ita.2'),
    fetchSoccerStandingsDirect('uefa.champions'),
  ]);

  const now = new Date();
  const updatedLabel = formatItalianDateTime(now);
  const top = topRaw.length > 0 ? topRaw : raiTop;
  const flash24h = raiTop.length > 0 ? raiTop : top;
  const liveSources: string[] = [];
  if (topRaw.length > 0 || politica.length > 0 || cronaca.length > 0) liveSources.push('ANSA');
  if (raiTop.length > 0) liveSources.push('RaiNews');
  if (serieAStandings.rows.length > 0) liveSources.push('Serie A');
  if (weather.length > 0) liveSources.push('Open-Meteo');
  if (currencies.rates.length > 0) liveSources.push('BCE');

  const pages: TeletextPage[] = [];
  const makePage = (
    number: number,
    title: string,
    category: string,
    accent: AccentKey,
    source: string,
    subpages: TeletextSubpage[],
    shortcuts: FastextShortcut[] = DEFAULT_SHORTCUTS
  ): TeletextPage => ({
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
                { page: 102, label: '24 Ore', detail: 'Brevi della giornata', accent: 'amber' },
                { page: 103, label: 'Prima Pagina', detail: 'Fatti principali', accent: 'amber' },
                { page: 120, label: 'Politica', detail: 'Parlamento e Governo', accent: 'neutral' },
                { page: 130, label: 'Economia', detail: 'Lavoro, fisco e imprese', accent: 'blue' },
                { page: 140, label: "Dall'Italia", detail: 'Cronaca nazionale', accent: 'red' },
                { page: 150, label: 'Dal Mondo', detail: 'Esteri e geopolitica', accent: 'blue' },
                { page: 160, label: 'Cultura', detail: 'Arte e spettacoli', accent: 'neutral' },
                { page: 170, label: 'Scienza & Tech', detail: 'Ricerca e digitale', accent: 'cyan' },
                { page: 171, label: 'Ambiente', detail: 'Clima ed energia', accent: 'green' },
                { page: 200, label: 'Sport', detail: 'Calcio, 203 Classifica', accent: 'green' },
                { page: 203, label: 'Classifica Serie A', detail: 'Tabella aggiornata', accent: 'green' },
                { page: 300, label: 'Borsa & Valute', detail: 'Cambi ufficiali BCE', accent: 'blue' },
                { page: 500, label: 'Programmi TV', detail: 'Fasce e palinsesti', accent: 'neutral' },
                { page: 640, label: 'Viabilità', detail: 'Traffico e mobilità', accent: 'amber' },
                { page: 700, label: 'Meteo Italia', detail: '701 Nord · 702 Centro · 703 Sud', accent: 'amber' },
                { page: 777, label: 'Sottotitoli', detail: 'Guida e accessibilità', accent: 'cyan' },
                { page: 800, label: 'Preferiti', detail: 'Le tue pagine salvate', accent: 'amber' },
              ],
            },
          ],
        },
      ])
    );

    pages.push(
      makePage(101, "Ultim'Ora", 'Flash', 'red', top[0].source, buildNewsSubpages(top, "Ultim'Ora · Flash in diretta", 4), [
        { color: 'red', label: 'Indice', page: 100 },
        { color: 'green', label: 'Sport', page: 200 },
        { color: 'yellow', label: 'Italia', page: 140 },
        { color: 'blue', label: 'Mondo', page: 150 },
      ])
    );
    pages.push(makePage(102, '24 Ore', 'Brevi', 'amber', flash24h[0].source, buildNewsSubpages(flash24h.slice(0, 8), 'Notizie 24 Ore', 4)));
    pages.push(makePage(103, 'Prima Pagina', 'Attualità', 'amber', top[0].source, buildNewsSubpages(top.slice(0, 6), 'Prima Pagina', 3)));
  }

  if (politica.length > 0) pages.push(makePage(120, 'Politica', 'Italia', 'neutral', politica[0].source, buildNewsSubpages(politica, 'Politica Italiana', 3)));
  if (economia.length > 0) {
    pages.push(makePage(130, 'Economia', 'Economia', 'blue', economia[0].source, buildNewsSubpages(economia, 'Economia e Lavoro', 3)));
    pages.push(makePage(301, 'Mercati & Finanza', 'Finanza', 'blue', economia[0].source, buildNewsSubpages(economia, 'Notizie Mercati e Finanza', 3)));
  }
  if (cronaca.length > 0) pages.push(makePage(140, "Dall'Italia", 'Cronaca', 'red', cronaca[0].source, buildNewsSubpages(cronaca, "Dall'Italia · Cronaca", 3)));
  if (esteri.length > 0) pages.push(makePage(150, 'Dal Mondo', 'Esteri', 'blue', esteri[0].source, buildNewsSubpages(esteri, 'Dal Mondo · Esteri', 3)));
  if (cultura.length > 0) pages.push(makePage(160, 'Cultura & Spettacolo', 'Cultura', 'neutral', cultura[0].source, buildNewsSubpages(cultura, 'Cultura e Spettacoli', 3)));
  if (scienza.length > 0) pages.push(makePage(170, 'Scienza & Tech', 'Innovazione', 'cyan', scienza[0].source, buildNewsSubpages(scienza, 'Scienza e Tecnologie', 3)));
  if (ambiente.length > 0) pages.push(makePage(171, 'Ambiente & Clima', 'Ambiente', 'green', ambiente[0].source, buildNewsSubpages(ambiente, 'Ambiente e Sostenibilità', 3)));

  if (sport.length > 0 || calcio.length > 0 || serieAStandings.rows.length > 0) {
    const leadSport = calcio[0] || sport[0];
    pages.push(
      makePage(200, 'Sport Indice', 'Sport', 'green', leadSport?.source || 'Ray D Sport', [
        {
          number: 1,
          total: 1,
          heading: 'Copertina Sport',
          blocks: [
            { type: 'kicker', text: 'In primo piano · Sport' },
            { type: 'headline', text: leadSport?.title || 'Serie A, risultati e classifiche aggiornate', size: 'lg' },
            ...(leadSport ? [{ type: 'lead' as const, text: leadSport.description }] : []),
            { type: 'divider' },
            {
              type: 'index',
              title: 'Sommario Sport',
              items: [
                { page: 201, label: 'Calcio', detail: 'Ultime notizie Serie A', accent: 'green' },
                { page: 202, label: 'Serie A · Risultati', detail: 'Giornata e tabellini', accent: 'green' },
                { page: 203, label: 'Serie A · Classifica', detail: 'Tutte e 20 le squadre', accent: 'amber' },
                { page: 204, label: 'Serie A · Calendario', detail: 'Prossime partite e orari', accent: 'green' },
                { page: 205, label: 'Serie B · Classifica', detail: 'Campionato cadetto', accent: 'green' },
                { page: 206, label: 'Champions League', detail: 'Classifica fase campionato', accent: 'blue' },
                { page: 260, label: 'Altri Sport', detail: 'Motori, tennis e basket', accent: 'green' },
              ],
            },
          ],
        },
      ], SPORT_SHORTCUTS)
    );
  }
  if (calcio.length > 0) pages.push(makePage(201, 'Calcio', 'Sport', 'green', calcio[0].source, buildNewsSubpages(calcio, 'Calcio Italiano ed Europeo', 3), SPORT_SHORTCUTS));
  if (serieAScoreboard.length > 0) {
    pages.push(
      makePage(202, 'Serie A · Risultati', 'Calcio', 'green', 'ESPN / Serie A', [
        {
          number: 1,
          total: 1,
          heading: 'Giornata',
          blocks: [
            { type: 'kicker', text: 'Serie A · Pagina 202' },
            { type: 'headline', text: 'Risultati e partite della giornata', size: 'md' },
            {
              type: 'data-table',
              headers: ['Incontro', 'Stato / Data', 'Ris.'],
              rows: serieAScoreboard.map((m) => ({ col1: `${m.home} - ${m.away}`, col2: m.status, col3: m.score, highlight: m.isLiveOrFinal })),
            },
          ],
        },
      ], SPORT_SHORTCUTS)
    );
    pages.push(
      makePage(204, 'Serie A · Calendario', 'Calcio', 'green', 'ESPN / Serie A', [
        {
          number: 1,
          total: 1,
          heading: 'Prossime gare',
          blocks: [
            { type: 'kicker', text: 'Serie A · Orari italiani' },
            { type: 'headline', text: 'Prossime partite in programma', size: 'md' },
            {
              type: 'data-table',
              headers: ['Partita', 'Data / Ora', 'Esito'],
              rows: serieAScoreboard.map((m) => ({ col1: `${m.home} - ${m.away}`, col2: m.dateLabel, col3: m.isLiveOrFinal ? m.score : 'Prog.', highlight: m.isLiveOrFinal })),
            },
          ],
        },
      ], SPORT_SHORTCUTS)
    );
  }
  if (serieAStandings.rows.length > 0) {
    pages.push(
      makePage(
        203,
        'Serie A · Classifica',
        'Calcio',
        'green',
        'ESPN / Serie A',
        buildStandingsSubpages(`Serie A ${serieAStandings.season}`.trim(), 'Classifica ufficiale Serie A', serieAStandings.rows, 'Legenda: G = Giocate, V/N/P = Vinte/Pareggiate/Perse, PT = Punti.', 10, 20),
        [
          { color: 'red', label: 'Risultati', page: 202 },
          { color: 'green', label: 'Calendario', page: 204 },
          { color: 'yellow', label: 'Serie B', page: 205 },
          { color: 'blue', label: 'Champions', page: 206 },
        ]
      )
    );
  }
  if (serieBStandings.rows.length > 0) {
    pages.push(makePage(205, 'Serie B · Classifica', 'Calcio', 'green', 'ESPN / Serie B', buildStandingsSubpages(`Serie B ${serieBStandings.season}`.trim(), 'Classifica Serie B', serieBStandings.rows, 'Legenda: G = Giocate, V/N/P = Vinte/Pareggiate/Perse, PT = Punti.', 10, 20), SPORT_SHORTCUTS));
  }
  if (championsStandings.rows.length > 0) {
    pages.push(makePage(206, 'Champions League', 'Calcio', 'blue', 'ESPN / UEFA', buildStandingsSubpages(`UEFA Champions ${championsStandings.season}`.trim(), 'Classifica Champions League', championsStandings.rows, 'Prime 24 posizioni della fase campionato.', 12, 24), SPORT_SHORTCUTS));
  }
  if (sport.length > 0) pages.push(makePage(260, 'Altri Sport', 'Sport', 'green', sport[0].source, buildNewsSubpages(sport, 'Altri Sport · Motori, Tennis e Basket', 3), SPORT_SHORTCUTS));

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
        { color: 'yellow', label: 'Mercati', page: 301 },
        { color: 'blue', label: 'Meteo', page: 700 },
      ])
    );
  }

  if (weather.length > 0) {
    const nord = weather.filter((w) => w.area === 'Nord');
    const centro = weather.filter((w) => w.area === 'Centro');
    const sud = weather.filter((w) => w.area === 'Sud');
    const meteoShortcuts: FastextShortcut[] = [
      { color: 'red', label: 'Nord', page: 701 },
      { color: 'green', label: 'Centro', page: 702 },
      { color: 'yellow', label: 'Sud', page: 703 },
      { color: 'blue', label: 'Indice', page: 100 },
    ];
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
      ], meteoShortcuts)
    );
    pages.push(makePage(701, 'Meteo Nord', 'Previsioni', 'amber', 'Open-Meteo', [{ number: 1, total: 1, heading: 'Nord', blocks: [{ type: 'kicker', text: 'Meteo Nord Italia · Pagina 701' }, { type: 'headline', text: 'Previsioni città del Nord', size: 'md' }, { type: 'weather-table', updatedAt: updatedLabel, cities: nord }] }], meteoShortcuts));
    pages.push(makePage(702, 'Meteo Centro', 'Previsioni', 'amber', 'Open-Meteo', [{ number: 1, total: 1, heading: 'Centro', blocks: [{ type: 'kicker', text: 'Meteo Centro Italia · Pagina 702' }, { type: 'headline', text: 'Previsioni città del Centro', size: 'md' }, { type: 'weather-table', updatedAt: updatedLabel, cities: centro }] }], meteoShortcuts));
    pages.push(makePage(703, 'Meteo Sud & Isole', 'Previsioni', 'amber', 'Open-Meteo', [{ number: 1, total: 1, heading: 'Sud', blocks: [{ type: 'kicker', text: 'Meteo Sud e Isole · Pagina 703' }, { type: 'headline', text: 'Previsioni Mezzogiorno e Isole', size: 'md' }, { type: 'weather-table', updatedAt: updatedLabel, cities: sud }] }], meteoShortcuts));
  }

  return {
    fetchedAt: now.toISOString(),
    editionLabel: updatedLabel,
    liveSources,
    signature: computeClientSignature(pages),
    pages,
  };
}
