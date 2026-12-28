import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileImage,
  FileText,
  Hash,
  Home,
  Maximize2,
  Menu,
  Minimize2,
  RefreshCw,
  Star,
} from 'lucide-react';
import { AppIcon } from './components/AppIcon';
import { ExportSheet } from './components/ExportSheet';
import { MenuSheet } from './components/MenuSheet';
import { NumericKeypad } from './components/NumericKeypad';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RaiOriginalSheet } from './components/RaiOriginalSheet';
import { TelevideoScreen } from './components/TelevideoScreen';
import { FALLBACK_PAGES } from './data/fallbackPages';
import { useOnlineStatus } from './hooks/usePWAInstall';
import {
  AppPreferences,
  TeletextPage,
  TelevideoPayload,
} from './types/televideo';
import { buildClientLivePayload, isNativeCapacitorApp } from './utils/clientLiveFeed';
import { downloadPagePdf, downloadPagePng } from './utils/exportPage';
import { THEME_LABELS, THEME_LIST, THEME_META_COLORS } from './utils/themes';

const PREFS_KEY = 'ray-d-televideo-prefs-v1';
const BOOKMARKS_KEY = 'ray-d-televideo-bookmarks-v3';
const CACHE_KEY = 'ray-d-televideo-cache-v3';

const DEFAULT_PREFS: AppPreferences = {
  theme: 'notte',
  fontScale: 'normale',
  scanlines: false,
  autoRotate: true,
  autoSync: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mergePages(base: TeletextPage[], incoming: TeletextPage[]): TeletextPage[] {
  const map = new Map<number, TeletextPage>();
  for (const p of base) map.set(p.number, p);
  for (const p of incoming) map.set(p.number, p);
  return Array.from(map.values()).sort((a, b) => a.number - b.number);
}

function formatClock(date: Date): string {
  return new Intl.DateTimeFormat('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export default function App() {
  const isOnline = useOnlineStatus();
  const appShellRef = useRef<HTMLDivElement>(null);

  const [preferences, setPreferences] = useState<AppPreferences>(() => ({
    ...DEFAULT_PREFS,
    ...readStorage<Partial<AppPreferences>>(PREFS_KEY, {}),
  }));
  const [bookmarks, setBookmarks] = useState<number[]>(() =>
    readStorage<number[]>(BOOKMARKS_KEY, [100, 101, 203, 700])
  );
  const [livePages, setLivePages] = useState<TeletextPage[]>(() => {
    const cached = readStorage<TelevideoPayload | null>(CACHE_KEY, null);
    return cached?.pages?.length ? cached.pages : [];
  });
  const [liveSources, setLiveSources] = useState<string[]>(() => {
    const cached = readStorage<TelevideoPayload | null>(CACHE_KEY, null);
    return cached?.liveSources || [];
  });
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>(() => {
    const cached = readStorage<TelevideoPayload | null>(CACHE_KEY, null);
    return cached?.editionLabel || '';
  });
  const lastSignatureRef = useRef<string>(
    readStorage<TelevideoPayload | null>(CACHE_KEY, null)?.signature || ''
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [backendMode, setBackendMode] = useState<'unknown' | 'server' | 'client'>('unknown');
  const backendModeRef = useRef<'unknown' | 'server' | 'client'>('unknown');
  backendModeRef.current = backendMode;
  const fetchingRef = useRef(false);

  const [currentPageNum, setCurrentPageNum] = useState(100);
  const currentPageNumRef = useRef(100);
  currentPageNumRef.current = currentPageNum;
  const [subpageIndex, setSubpageIndex] = useState(0);
  const [pageBuffer, setPageBuffer] = useState('');
  const bufferTimerRef = useRef<number | null>(null);

  const [showKeypadSheet, setShowKeypadSheet] = useState(false);
  const [showExportSheet, setShowExportSheet] = useState(false);
  const [showMenuSheet, setShowMenuSheet] = useState(false);
  const [raiOriginalPage, setRaiOriginalPage] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [clockLabel, setClockLabel] = useState(() => formatClock(new Date()));

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Sync theme to document root & mobile status bar meta tag
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', preferences.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLORS[preferences.theme]);
    }
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
    } catch {
      // ignore quota issues
    }
  }, [preferences]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore quota issues
    }
  }, [bookmarks]);

  // Live clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockLabel(formatClock(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Build complete sorted pages list including dynamic page 800 (Preferiti)
  const allPages = useMemo<TeletextPage[]>(() => {
    const merged = mergePages(FALLBACK_PAGES, livePages);
    const bookmarkedEntries = bookmarks
      .map((num) => merged.find((p) => p.number === num))
      .filter((p): p is TeletextPage => Boolean(p));

    const favPage: TeletextPage = {
      number: 800,
      title: 'Preferiti',
      category: 'Salvate',
      accent: 'amber',
      updatedAt: 'Locale',
      source: 'Questo dispositivo',
      isLive: false,
      shortcuts: [
        { color: 'red', label: 'Indice', page: 100 },
        { color: 'green', label: 'Sport', page: 200 },
        { color: 'yellow', label: 'Meteo', page: 700 },
        { color: 'blue', label: 'Borsa', page: 300 },
      ],
      subpages: [
        {
          number: 1,
          total: 1,
          heading: 'Preferiti',
          blocks: [
            { type: 'kicker', text: 'Le tue pagine salvate' },
            {
              type: 'headline',
              text:
                bookmarkedEntries.length > 0
                  ? `${bookmarkedEntries.length} ${
                      bookmarkedEntries.length === 1 ? 'pagina salvata' : 'pagine salvate'
                    }`
                  : 'Nessuna pagina nei preferiti',
              size: 'md',
            },
            ...(bookmarkedEntries.length > 0
              ? [
                  {
                    type: 'index' as const,
                    items: bookmarkedEntries.map((p) => ({
                      page: p.number,
                      label: p.title,
                      detail: p.category,
                      accent: p.accent,
                    })),
                  },
                ]
              : [
                  {
                    type: 'paragraph' as const,
                    text: 'Tocca la stella nella barra superiore di qualsiasi pagina per aggiungerla a questo elenco rapido.',
                  },
                ]),
            { type: 'divider' as const },
            {
              type: 'note' as const,
              label: 'Archivio locale',
              text: 'I preferiti vengono salvati direttamente su questo dispositivo e rimangono disponibili anche offline.',
            },
          ],
        },
      ],
    };

    const alphaItems = [...merged, favPage]
      .sort((a, b) => a.title.localeCompare(b.title, 'it'))
      .map((p) => ({
        page: p.number,
        label: p.title,
        detail: p.category,
        accent: p.accent,
      }));

    const alphaItemsPerSub = 14;
    const alphaChunks: (typeof alphaItems)[] = [];
    for (let i = 0; i < alphaItems.length; i += alphaItemsPerSub) {
      alphaChunks.push(alphaItems.slice(i, i + alphaItemsPerSub));
    }

    const indexAZPage: TeletextPage = {
      number: 799,
      title: 'Indice A–Z',
      category: 'Indice',
      accent: 'amber',
      updatedAt: 'Locale',
      source: 'Ray D Redazione',
      isLive: false,
      shortcuts: [
        { color: 'red', label: 'Indice', page: 100 },
        { color: 'green', label: 'Sport', page: 200 },
        { color: 'yellow', label: 'Prog. TV', page: 500 },
        { color: 'blue', label: 'Preferiti', page: 800 },
      ],
      subpages: alphaChunks.map((items, idx) => ({
        number: idx + 1,
        total: alphaChunks.length,
        heading: `A–Z (${idx + 1}/${alphaChunks.length})`,
        blocks: [
          { type: 'kicker', text: `Indice Alfabetico · ${alphaItems.length} pagine` },
          {
            type: 'headline',
            text: 'Tutte le pagine dalla A alla Z',
            size: 'md',
          },
          { type: 'index', items },
        ],
      })),
    };

    return [...merged, indexAZPage, favPage].sort((a, b) => a.number - b.number);
  }, [livePages, bookmarks]);

  const currentPageIndex = useMemo(() => {
    const idx = allPages.findIndex((p) => p.number === currentPageNum);
    return idx >= 0 ? idx : 0;
  }, [allPages, currentPageNum]);

  const currentPage = allPages[currentPageIndex] || allPages[0];
  const isBookmarked = bookmarks.includes(currentPage.number);

  const applyIncomingPayload = useCallback(
    (
      payload: TelevideoPayload,
      options?: { announceIfChanged?: boolean; forceToast?: boolean; merge?: boolean }
    ) => {
      if (!payload.pages || payload.pages.length === 0) return;

      const prevSig = lastSignatureRef.current;
      const nextSig = payload.signature || '';
      const changed = Boolean(prevSig && nextSig && prevSig !== nextSig);

      setLivePages((prev) => {
        const nextPages = options?.merge ? mergePages(prev, payload.pages) : payload.pages;
        try {
          window.localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ...payload, pages: nextPages })
          );
        } catch {
          // ignore quota issues
        }
        return nextPages;
      });
      setLiveSources(payload.liveSources || []);
      setLastUpdatedLabel(payload.editionLabel || '');
      if (nextSig) {
        lastSignatureRef.current = nextSig;
      }

      // Clamp subpage index safely if live refresh changed subpage count on current page
      setSubpageIndex((curr) => {
        const updatedCurrent = payload.pages.find((p) => p.number === currentPageNumRef.current);
        if (!updatedCurrent) return curr;
        return curr < updatedCurrent.subpages.length ? curr : 0;
      });

      if (options?.forceToast) {
        notify('Notizie e dati aggiornati');
      } else if (options?.announceIfChanged && changed) {
        const timePart = new Intl.DateTimeFormat('it-IT', {
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date());
        notify(`Edizione aggiornata · ${timePart}`);
      }
    },
    [notify]
  );

  const fetchLive = useCallback(
    async (force = false) => {
      if (fetchingRef.current && !force) return;
      fetchingRef.current = true;
      if (force) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const isStaticEnv =
        isNativeCapacitorApp() ||
        (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'));

      const applyPartial = (partial: TelevideoPayload) => {
        applyIncomingPayload(partial, { announceIfChanged: false, merge: true });
      };

      try {
        if (!isStaticEnv && backendModeRef.current !== 'client') {
          const res = await fetch(force ? '/api/televideo?refresh=1' : '/api/televideo', {
            cache: 'no-store',
          });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.includes('application/json')) {
            const payload = (await res.json()) as TelevideoPayload;
            if (payload.pages && payload.pages.length > 0) {
              setBackendMode('server');
              applyIncomingPayload(payload, { forceToast: force, announceIfChanged: !force });
              return;
            }
          }
        }
        // Static hosting / Android APK mode (CapacitorHttp direct RSS + progressive waves)
        setBackendMode('client');
        const clientPayload = await buildClientLivePayload(applyPartial);
        if (clientPayload.pages.length > 0) {
          applyIncomingPayload(clientPayload, {
            forceToast: force,
            announceIfChanged: !force,
            merge: true,
          });
        } else if (force) {
          notify('Nessun feed live raggiungibile al momento');
        }
      } catch {
        try {
          setBackendMode('client');
          const clientPayload = await buildClientLivePayload(applyPartial);
          if (clientPayload.pages.length > 0) {
            applyIncomingPayload(clientPayload, {
              forceToast: force,
              announceIfChanged: !force,
              merge: true,
            });
          } else if (force) {
            notify('Modalità offline: dati salvati mantenuti');
          }
        } catch {
          if (force) {
            notify('Modalità offline: dati salvati mantenuti');
          }
        }
      } finally {
        fetchingRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [applyIncomingPayload, notify]
  );

  // Initial fetch + reactive SSE stream (server mode) or 60s direct refresh (Pages / APK)
  useEffect(() => {
    void fetchLive(false);
  }, [fetchLive]);

  useEffect(() => {
    if (!preferences.autoSync) return;

    let es: EventSource | null = null;
    if (backendMode === 'server') {
      try {
        es = new EventSource('/api/televideo/stream');
        es.addEventListener('snapshot', (ev) => {
          try {
            const payload = JSON.parse((ev as MessageEvent).data) as TelevideoPayload;
            applyIncomingPayload(payload, { announceIfChanged: false });
          } catch {
            // ignore malformed payload
          }
        });
        es.addEventListener('update', (ev) => {
          try {
            const payload = JSON.parse((ev as MessageEvent).data) as TelevideoPayload;
            applyIncomingPayload(payload, { announceIfChanged: true });
          } catch {
            // ignore malformed payload
          }
        });
      } catch {
        // fallback polling covers environments without EventSource
      }
    }

    const intervalMs = backendMode === 'client' ? 60000 : 90000;
    const pollId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchLive(false);
      }
    }, intervalMs);

    const handleVisible = () => {
      if (document.visibilityState === 'visible') {
        void fetchLive(false);
      }
    };

    const handleReconnect = () => {
      void fetchLive(false);
    };

    document.addEventListener('visibilitychange', handleVisible);
    window.addEventListener('online', handleReconnect);

    return () => {
      es?.close();
      window.clearInterval(pollId);
      document.removeEventListener('visibilitychange', handleVisible);
      window.removeEventListener('online', handleReconnect);
    };
  }, [preferences.autoSync, backendMode, applyIncomingPayload, fetchLive]);

  // Optional auto-rotate subpages
  useEffect(() => {
    if (!preferences.autoRotate || currentPage.subpages.length <= 1) return;
    const id = window.setInterval(() => {
      setSubpageIndex((prev) => (prev + 1) % currentPage.subpages.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [preferences.autoRotate, currentPage.subpages.length]);

  // Track native fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      if (document.fullscreenElement) {
        setIsFullscreen(true);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const navigateToPage = useCallback(
    (num: number) => {
      const exact = allPages.find((p) => p.number === num);
      if (exact) {
        setCurrentPageNum(exact.number);
        setSubpageIndex(0);
        setPageBuffer('');
        setRaiOriginalPage(null);
        return;
      }
      if (num >= 100 && num <= 899) {
        setPageBuffer('');
        setRaiOriginalPage(num);
        notify(`Pag. ${num} aperta in vista Rai originale`);
        return;
      }
      setCurrentPageNum(100);
      setSubpageIndex(0);
      setPageBuffer('');
      notify(`Numero fuori intervallo (100–899) → pag. 100`);
    },
    [allPages, notify]
  );

  const handlePrevPage = useCallback(() => {
    const prevIdx = (currentPageIndex - 1 + allPages.length) % allPages.length;
    setCurrentPageNum(allPages[prevIdx].number);
    setSubpageIndex(0);
    setPageBuffer('');
  }, [allPages, currentPageIndex]);

  const handleNextPage = useCallback(() => {
    const nextIdx = (currentPageIndex + 1) % allPages.length;
    setCurrentPageNum(allPages[nextIdx].number);
    setSubpageIndex(0);
    setPageBuffer('');
  }, [allPages, currentPageIndex]);

  const handleDigit = useCallback(
    (digit: string) => {
      if (bufferTimerRef.current) {
        window.clearTimeout(bufferTimerRef.current);
      }
      setPageBuffer((prev) => {
        const next = (prev + digit).slice(0, 3);
        if (next.length === 3) {
          const parsed = Number(next);
          window.setTimeout(() => {
            navigateToPage(parsed);
            setShowKeypadSheet(false);
          }, 120);
        } else {
          bufferTimerRef.current = window.setTimeout(() => {
            setPageBuffer('');
          }, 2600);
        }
        return next;
      });
    },
    [navigateToPage]
  );

  const handleBackspaceBuffer = useCallback(() => {
    setPageBuffer((prev) => prev.slice(0, -1));
  }, []);

  const handleClearBuffer = useCallback(() => {
    setPageBuffer('');
  }, []);

  const handleSubmitBuffer = useCallback(() => {
    if (!pageBuffer) return;
    const parsed = Number(pageBuffer.length === 1 ? `${pageBuffer}00` : pageBuffer.length === 2 ? `${pageBuffer}0` : pageBuffer);
    navigateToPage(parsed);
    setShowKeypadSheet(false);
  }, [pageBuffer, navigateToPage]);

  const handleToggleBookmark = useCallback(() => {
    setBookmarks((prev) => {
      const exists = prev.includes(currentPage.number);
      if (exists) {
        notify(`Pag. ${currentPage.number} rimossa dai preferiti`);
        return prev.filter((n) => n !== currentPage.number);
      }
      notify(`Pag. ${currentPage.number} aggiunta ai preferiti`);
      return [...prev, currentPage.number].sort((a, b) => a - b);
    });
  }, [currentPage.number, notify]);

  const handleToggleFullscreen = useCallback(async () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    try {
      if (next && !document.fullscreenElement && appShellRef.current?.requestFullscreen) {
        await appShellRef.current.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // iFrame sandbox fallback: CSS fullscreen state still applies seamlessly
    }
  }, [isFullscreen]);

  const handleQuickSavePng = useCallback(async () => {
    try {
      const { filename } = await downloadPagePng(currentPage, subpageIndex, preferences.theme);
      notify(`Salvata immagine ${filename}`);
    } catch {
      notify('Errore nella creazione del PNG');
    }
  }, [currentPage, subpageIndex, preferences.theme, notify]);

  const handleQuickSavePdf = useCallback(async () => {
    try {
      const filename = await downloadPagePdf(
        currentPage,
        subpageIndex,
        preferences.theme,
        '9:16'
      );
      notify(`Salvato PDF ${filename}`);
    } catch {
      notify('Errore nella creazione del PDF');
    }
  }, [currentPage, subpageIndex, preferences.theme, notify]);

  const updatePreferences = useCallback((patch: Partial<AppPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
        return;
      }
      switch (e.key) {
        case 'Enter':
          if (pageBuffer) {
            e.preventDefault();
            handleSubmitBuffer();
          }
          break;
        case 'Backspace':
          if (pageBuffer) {
            e.preventDefault();
            handleBackspaceBuffer();
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handlePrevPage();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNextPage();
          break;
        case 'ArrowDown':
          if (currentPage.subpages.length > 1) {
            e.preventDefault();
            setSubpageIndex((prev) => (prev + 1) % currentPage.subpages.length);
          }
          break;
        case 'ArrowUp':
          if (currentPage.subpages.length > 1) {
            e.preventDefault();
            setSubpageIndex(
              (prev) => (prev - 1 + currentPage.subpages.length) % currentPage.subpages.length
            );
          }
          break;
        case 's':
        case 'S':
          setShowExportSheet(true);
          break;
        case 'f':
        case 'F':
          handleToggleFullscreen();
          break;
        case 'b':
        case 'B':
          handleToggleBookmark();
          break;
        case 'r':
        case 'R':
          fetchLive(true);
          break;
        case 'Escape':
          setShowKeypadSheet(false);
          setShowExportSheet(false);
          setShowMenuSheet(false);
          setRaiOriginalPage(null);
          setPageBuffer('');
          if (isFullscreen && !document.fullscreenElement) {
            setIsFullscreen(false);
          }
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleDigit,
    handleSubmitBuffer,
    handleBackspaceBuffer,
    handlePrevPage,
    handleNextPage,
    handleToggleFullscreen,
    handleToggleBookmark,
    fetchLive,
    pageBuffer,
    currentPage.subpages.length,
    isFullscreen,
  ]);

  return (
    <div
      ref={appShellRef}
      className="min-h-[100dvh] h-[100dvh] w-full bg-[var(--rtv-studio-bg)] text-[var(--rtv-text)] flex flex-col lg:items-center lg:justify-center overflow-hidden"
    >
      {/* Desktop Broadcast Studio Layout (shows rails when not in fullscreen) */}
      <div
        className={`w-full h-full flex items-stretch lg:items-center lg:justify-center ${
          isFullscreen
            ? 'p-0'
            : 'lg:max-w-[1280px] lg:px-8 lg:py-4 lg:grid lg:grid-cols-[260px_auto_272px] lg:gap-10 xl:gap-14'
        }`}
      >
        {/* LEFT STUDIO RAIL (Desktop only, hidden in fullscreen) */}
        {!isFullscreen && (
          <aside className="hidden lg:flex flex-col h-[min(calc(100dvh-3rem),880px)] justify-between py-2">
            <div className="flex flex-col min-h-0 flex-1">
              {/* Brand masthead */}
              <div className="flex items-center gap-3 pb-5 border-b border-[var(--rtv-border)]">
                <AppIcon size={44} />
                <div className="min-w-0">
                  <div className="font-display font-bold text-[18px] tracking-[-0.02em] leading-tight text-[var(--rtv-text)]">
                    Ray D Televideo
                  </div>
                  <div className="font-mono-tv text-[11px] text-[var(--rtv-text-subtle)] mt-0.5">
                    Edizione 9:16 · {clockLabel}
                  </div>
                </div>
              </div>

              {/* Directory */}
              <div className="flex-1 overflow-y-auto rtv-scroll py-3 space-y-0.5">
                {allPages.map((p) => {
                  const active = p.number === currentPage.number;
                  return (
                    <button
                      key={p.number}
                      type="button"
                      onClick={() => navigateToPage(p.number)}
                      className={`w-full min-h-[38px] px-2.5 rounded-lg flex items-center justify-between gap-2 text-left transition-colors ${
                        active
                          ? 'bg-[var(--rtv-surface)] text-[var(--rtv-text)]'
                          : 'text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface)] hover:text-[var(--rtv-text)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono-tv text-[12px] font-bold w-8 shrink-0 ${
                            active ? 'text-[var(--rtv-accent)]' : 'text-[var(--rtv-text-subtle)]'
                          }`}
                        >
                          {p.number}
                        </span>
                        <span className="text-[13px] font-medium truncate">{p.title}</span>
                      </span>
                      {bookmarks.includes(p.number) && (
                        <Star
                          className="w-3 h-3 shrink-0"
                          fill="var(--rtv-accent)"
                          stroke="var(--rtv-accent)"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer actions */}
            <div className="pt-4 border-t border-[var(--rtv-border)] space-y-2.5">
              <PWAInstallButton />
              <div className="flex items-center justify-between text-[11px] font-mono-tv text-[var(--rtv-text-subtle)]">
                <span className="truncate">
                  {lastUpdatedLabel
                    ? `Agg. ${lastUpdatedLabel.split(',').pop()?.trim() || lastUpdatedLabel}`
                    : liveSources.length > 0
                      ? liveSources.slice(0, 2).join(' · ')
                      : 'Locale'}
                </span>
                <button
                  type="button"
                  onClick={() => fetchLive(true)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1 hover:text-[var(--rtv-text)] transition-colors disabled:opacity-40 shrink-0"
                >
                  <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                  Aggiorna
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* CENTERPIECE 9:16 TELEVIDEO FRAME */}
        <main
          className={`flex flex-col w-full h-full ${
            isFullscreen
              ? 'lg:h-[100dvh] lg:w-auto lg:aspect-[9/16] lg:mx-auto relative'
              : 'lg:rtv-frame-desktop lg:rounded-[30px] lg:border lg:border-[var(--rtv-border-strong)] lg:overflow-hidden lg:shadow-[var(--rtv-shadow)]'
          }`}
        >
          {/* Floating exit fullscreen button when desktop fullscreen is active */}
          {isFullscreen && (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Esci da schermo intero"
              className="hidden lg:flex fixed top-4 right-4 z-40 min-h-[40px] px-3 rounded-xl bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] text-[12px] font-medium text-[var(--rtv-text)] items-center gap-2 hover:bg-[var(--rtv-surface-hover)]"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Esci</span>
            </button>
          )}

          {/* Core 9:16 Televideo Screen */}
          <div className="flex-1 min-h-0 flex flex-col">
            <TelevideoScreen
              page={currentPage}
              subpageIndex={subpageIndex}
              pageBuffer={pageBuffer}
              fontScale={preferences.fontScale}
              scanlines={preferences.scanlines}
              autoRotate={preferences.autoRotate}
              isBookmarked={isBookmarked}
              clockLabel={clockLabel}
              loading={loading}
              onNavigate={navigateToPage}
              onPrevPage={handlePrevPage}
              onNextPage={handleNextPage}
              onSubpageChange={setSubpageIndex}
              onToggleAutoRotate={() =>
                updatePreferences({ autoRotate: !preferences.autoRotate })
              }
              onToggleBookmark={handleToggleBookmark}
              onOpenKeypad={() => setShowKeypadSheet(true)}
            />
          </div>

          {/* Mobile & Fullscreen Compact Thumb Dock (56px, total sticky height ~106px <= 15% viewport) */}
          <nav
            aria-label="Navigazione Televideo"
            className={`${
              isFullscreen ? 'grid' : 'grid lg:hidden'
            } grid-cols-5 items-center min-h-[58px] pt-1 pb-safe shrink-0 border-t border-[var(--rtv-border)] bg-[var(--rtv-bg)]`}
          >
            <button
              type="button"
              onClick={() => navigateToPage(100)}
              className="min-h-[46px] flex flex-col items-center justify-center gap-0.5 text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] active:scale-95 transition"
            >
              <Home
                className="w-[19px] h-[19px]"
                stroke={currentPage.number === 100 ? 'var(--rtv-accent)' : 'currentColor'}
              />
              <span
                className={`text-[10px] font-medium ${
                  currentPage.number === 100
                    ? 'text-[var(--rtv-accent)]'
                    : 'text-[var(--rtv-text-subtle)]'
                }`}
              >
                100
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrevPage}
              aria-label="Pagina precedente"
              className="min-h-[46px] flex flex-col items-center justify-center gap-0.5 text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] active:scale-95 transition"
            >
              <ChevronLeft className="w-[20px] h-[20px]" />
              <span className="text-[10px] font-medium text-[var(--rtv-text-subtle)]">
                Prec.
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowKeypadSheet(true)}
              aria-label="Apri tastierino numerico"
              className="min-h-[46px] flex flex-col items-center justify-center gap-0.5 text-[var(--rtv-accent)] active:scale-95 transition"
            >
              <Hash className="w-[20px] h-[20px]" />
              <span className="text-[10px] font-semibold">Pagina</span>
            </button>

            <button
              type="button"
              onClick={() => setShowExportSheet(true)}
              aria-label="Salva in immagine o PDF"
              className="min-h-[46px] flex flex-col items-center justify-center gap-0.5 text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] active:scale-95 transition"
            >
              <Download className="w-[19px] h-[19px]" />
              <span className="text-[10px] font-medium text-[var(--rtv-text-subtle)]">
                Salva
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowMenuSheet(true)}
              aria-label="Apri menu e impostazioni"
              className="min-h-[46px] flex flex-col items-center justify-center gap-0.5 text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] active:scale-95 transition"
            >
              <Menu className="w-[19px] h-[19px]" />
              <span className="text-[10px] font-medium text-[var(--rtv-text-subtle)]">
                Menu
              </span>
            </button>
          </nav>
        </main>

        {/* RIGHT STUDIO RAIL: Keypad, Export & Theme Controls (Desktop only) */}
        {!isFullscreen && (
          <aside className="hidden lg:flex flex-col h-[min(calc(100dvh-3rem),880px)] justify-between py-2 gap-6">
            {/* Embedded tactile keypad */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="font-mono-tv text-[11px] font-medium text-[var(--rtv-text-subtle)]">
                  Telecomando
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevPage}
                    aria-label="Pagina precedente"
                    className="w-8 h-8 rounded-lg border border-[var(--rtv-border)] bg-[var(--rtv-surface)] flex items-center justify-center text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPage}
                    aria-label="Pagina successiva"
                    className="w-8 h-8 rounded-lg border border-[var(--rtv-border)] bg-[var(--rtv-surface)] flex items-center justify-center text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <NumericKeypad
                compact
                buffer={pageBuffer}
                onDigit={handleDigit}
                onBackspace={handleBackspaceBuffer}
                onClear={handleClearBuffer}
                onSubmit={handleSubmitBuffer}
                onQuickJump={navigateToPage}
              />
            </div>

            {/* Export desk */}
            <div className="space-y-2.5 pt-4 border-t border-[var(--rtv-border)]">
              <p className="font-mono-tv text-[11px] font-medium text-[var(--rtv-text-subtle)]">
                Esporta pagina {currentPage.number}
              </p>
              <button
                type="button"
                onClick={handleQuickSavePng}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--rtv-accent)] text-[var(--rtv-accent-ink)] font-semibold text-[13px] flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition"
              >
                <FileImage className="w-4 h-4" />
                <span>Salva PNG (9:16)</span>
              </button>
              <button
                type="button"
                onClick={handleQuickSavePdf}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--rtv-border-strong)] bg-[var(--rtv-surface)] text-[var(--rtv-text)] font-medium text-[13px] flex items-center justify-center gap-2 hover:bg-[var(--rtv-surface-hover)] active:scale-[0.99] transition"
              >
                <FileText className="w-4 h-4" />
                <span>Salva PDF (9:16)</span>
              </button>
              <button
                type="button"
                onClick={() => setShowExportSheet(true)}
                className="w-full min-h-[36px] text-[12px] text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] transition-colors"
              >
                Anteprima e formato A4
              </button>
            </div>

            {/* Preferences */}
            <div className="space-y-3 pt-4 border-t border-[var(--rtv-border)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-0.5">
                  <span className="font-mono-tv text-[10.5px] text-[var(--rtv-text-subtle)]">
                    Tema ({THEME_LIST.length})
                  </span>
                  <span className="font-mono-tv text-[10.5px] text-[var(--rtv-accent)] truncate max-w-[140px]">
                    {THEME_LABELS[preferences.theme]}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 p-1.5 rounded-xl bg-[var(--rtv-surface)] border border-[var(--rtv-border)]">
                  {THEME_LIST.map((t) => {
                    const active = preferences.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => updatePreferences({ theme: t.id })}
                        title={t.label}
                        aria-label={`Tema ${t.label}`}
                        aria-pressed={active}
                        className={`h-8 rounded-lg flex items-center justify-center border transition-transform active:scale-95 ${
                          active
                            ? 'border-[var(--rtv-accent)] ring-1 ring-[var(--rtv-accent)]/50'
                            : 'border-[var(--rtv-border)] hover:border-[var(--rtv-border-strong)]'
                        }`}
                        style={{ backgroundColor: t.bg }}
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: t.accent }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updatePreferences({
                      fontScale: preferences.fontScale === 'normale' ? 'grande' : 'normale',
                    })
                  }
                  className="min-h-[36px] px-1.5 rounded-lg border border-[var(--rtv-border)] text-[11px] font-medium text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] hover:bg-[var(--rtv-surface)] transition-colors whitespace-nowrap"
                >
                  Testo {preferences.fontScale === 'grande' ? 'Gr.' : 'Nor.'}
                </button>
                <button
                  type="button"
                  onClick={() => updatePreferences({ scanlines: !preferences.scanlines })}
                  className="min-h-[36px] px-1.5 rounded-lg border border-[var(--rtv-border)] text-[11px] font-medium text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] hover:bg-[var(--rtv-surface)] transition-colors whitespace-nowrap"
                >
                  Linee {preferences.scanlines ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => updatePreferences({ autoSync: !preferences.autoSync })}
                  className={`min-h-[36px] px-1.5 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${
                    preferences.autoSync
                      ? 'border-[var(--rtv-accent)]/40 text-[var(--rtv-accent)] bg-[var(--rtv-surface)]'
                      : 'border-[var(--rtv-border)] text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)]'
                  }`}
                >
                  Auto {preferences.autoSync ? 'On' : 'Off'}
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--rtv-border)] bg-[var(--rtv-surface)] text-[12.5px] font-medium text-[var(--rtv-text)] hover:bg-[var(--rtv-surface-hover)] flex items-center justify-center gap-2 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Schermo intero</span>
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Keypad Drawer */}
      {showKeypadSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowKeypadSheet(false)}
        >
          <div
            className="rtv-sheet-enter w-full sm:max-w-[380px] rounded-t-3xl sm:rounded-2xl bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] p-5 pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[var(--rtv-border-strong)] rounded-full mx-auto mb-3 sm:hidden" />
            <NumericKeypad
              buffer={pageBuffer}
              onDigit={handleDigit}
              onBackspace={handleBackspaceBuffer}
              onClear={handleClearBuffer}
              onSubmit={handleSubmitBuffer}
              onQuickJump={(num) => {
                navigateToPage(num);
                setShowKeypadSheet(false);
              }}
              onClose={() => setShowKeypadSheet(false)}
            />
          </div>
        </div>
      )}

      {/* Export PNG / PDF Sheet */}
      {showExportSheet && (
        <ExportSheet
          page={currentPage}
          subpageIndex={subpageIndex}
          theme={preferences.theme}
          onClose={() => setShowExportSheet(false)}
          onNotify={notify}
        />
      )}

      {/* Menu / Directory / Preferences Sheet */}
      {showMenuSheet && (
        <MenuSheet
          pages={allPages}
          currentPageNumber={currentPage.number}
          bookmarks={bookmarks}
          preferences={preferences}
          isFullscreen={isFullscreen}
          liveSources={liveSources}
          refreshing={refreshing}
          onNavigate={navigateToPage}
          onUpdatePreferences={updatePreferences}
          onToggleFullscreen={handleToggleFullscreen}
          onRefresh={() => fetchLive(true)}
          onOpenRaiOriginal={(num) => setRaiOriginalPage(num)}
          onClose={() => setShowMenuSheet(false)}
        />
      )}

      {/* Hybrid Iframe Fallback: Televideo Rai originale */}
      {raiOriginalPage !== null && (
        <RaiOriginalSheet
          pageNumber={raiOriginalPage}
          onChangePage={setRaiOriginalPage}
          onClose={() => setRaiOriginalPage(null)}
        />
      )}

      {/* Non-intrusive offline indicator */}
      {!isOnline && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] px-3.5 py-1.5 rounded-xl bg-[#9a3412] text-white text-[12px] font-medium shadow-lg whitespace-nowrap">
          Modalità offline · Dati salvati
        </div>
      )}

      {/* Brief feedback toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-xl bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] text-[12.5px] font-medium text-[var(--rtv-text)] shadow-xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
