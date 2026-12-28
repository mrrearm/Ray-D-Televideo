import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
} from 'lucide-react';
import {
  AccentKey,
  FontScale,
  TeletextBlock,
  TeletextPage,
} from '../types/televideo';
import { AppIcon } from './AppIcon';

interface TelevideoScreenProps {
  page: TeletextPage;
  subpageIndex: number;
  pageBuffer: string;
  fontScale: FontScale;
  scanlines: boolean;
  autoRotate: boolean;
  isBookmarked: boolean;
  clockLabel: string;
  loading?: boolean;
  onNavigate: (pageNumber: number) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onSubpageChange: (index: number) => void;
  onToggleAutoRotate: () => void;
  onToggleBookmark: () => void;
  onOpenKeypad: () => void;
}

const ACCENT_VAR: Record<AccentKey, string> = {
  amber: 'var(--rtv-accent)',
  red: 'var(--rtv-red)',
  green: 'var(--rtv-green)',
  blue: 'var(--rtv-blue)',
  cyan: 'var(--rtv-cyan)',
  neutral: 'var(--rtv-text)',
};

const SHORTCUT_COLOR = {
  red: 'var(--rtv-red)',
  green: 'var(--rtv-green)',
  yellow: 'var(--rtv-yellow)',
  blue: 'var(--rtv-blue)',
} as const;

export function TelevideoScreen({
  page,
  subpageIndex,
  pageBuffer,
  fontScale,
  scanlines,
  autoRotate,
  isBookmarked,
  clockLabel,
  loading = false,
  onNavigate,
  onPrevPage,
  onNextPage,
  onSubpageChange,
  onToggleAutoRotate,
  onToggleBookmark,
  onOpenKeypad,
}: TelevideoScreenProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [swipeHint, setSwipeHint] = useState<'prev' | 'next' | null>(null);

  const subpage = page.subpages[subpageIndex] || page.subpages[0];
  const accentColor = ACCENT_VAR[page.accent];
  const large = fontScale === 'grande';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [page.number, subpageIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.45) {
      if (dx < 0) {
        setSwipeHint('next');
        onNextPage();
      } else {
        setSwipeHint('prev');
        onPrevPage();
      }
      window.setTimeout(() => setSwipeHint(null), 220);
    }
  };

  const renderBlock = (block: TeletextBlock, idx: number) => {
    switch (block.type) {
      case 'kicker':
        return (
          <p
            key={idx}
            style={{ color: accentColor }}
            className="font-mono-tv text-[11px] font-semibold tracking-[0.04em] leading-tight"
          >
            {block.text}
          </p>
        );

      case 'headline':
        return (
          <h1
            key={idx}
            style={{ textWrap: 'balance' }}
            className={`font-display font-bold tracking-[-0.025em] leading-[1.12] text-[var(--rtv-text)] ${
              block.size === 'lg'
                ? large
                  ? 'text-[26px]'
                  : 'text-[23px]'
                : large
                  ? 'text-[22px]'
                  : 'text-[19px]'
            }`}
          >
            {block.text}
          </h1>
        );

      case 'lead':
        return (
          <p
            key={idx}
            className={`leading-[1.52] text-[var(--rtv-text-muted)] ${
              large ? 'text-[15.5px]' : 'text-[14px]'
            }`}
          >
            {block.text}
          </p>
        );

      case 'paragraph':
        return (
          <div key={idx} className="space-y-2">
            <p
              className={`leading-[1.58] text-[var(--rtv-text)] ${
                large ? 'text-[15.5px]' : 'text-[14px]'
              }`}
            >
              {block.text}
            </p>
            {block.linkPage && (
              <button
                type="button"
                onClick={() => onNavigate(block.linkPage!)}
                className="inline-flex items-center gap-1.5 text-[12px] font-mono-tv font-semibold text-[var(--rtv-accent)] hover:opacity-80 transition-opacity min-h-[36px]"
              >
                <span>Vai a pagina {block.linkPage}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );

      case 'divider':
        return <hr key={idx} className="border-0 border-t border-[var(--rtv-border)] my-1" />;

      case 'index':
        return (
          <div key={idx} className="space-y-0.5">
            {block.title && (
              <p className="font-mono-tv text-[11px] font-medium text-[var(--rtv-text-subtle)] pb-1.5">
                {block.title}
              </p>
            )}
            <div className="divide-y divide-[var(--rtv-border)]">
              {block.items.map((item) => (
                <button
                  key={`${item.page}-${item.label}`}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="w-full min-h-[44px] py-2 flex items-center gap-3 text-left group hover:bg-[var(--rtv-surface-hover)] -mx-2 px-2 rounded-lg transition-colors active:scale-[0.99]"
                >
                  <span
                    style={{ color: item.accent ? ACCENT_VAR[item.accent] : 'var(--rtv-accent)' }}
                    className="font-mono-tv text-[13.5px] font-bold w-9 shrink-0"
                  >
                    {item.page}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span
                      className={`block font-medium text-[var(--rtv-text)] truncate ${
                        large ? 'text-[15px]' : 'text-[14px]'
                      }`}
                    >
                      {item.label}
                    </span>
                    {item.detail && (
                      <span className="block text-[11.5px] text-[var(--rtv-text-subtle)] truncate">
                        {item.detail}
                      </span>
                    )}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[var(--rtv-text-subtle)] group-hover:text-[var(--rtv-text)] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>
        );

      case 'news-list':
        return (
          <div key={idx} className="divide-y divide-[var(--rtv-border)]">
            {block.items.map((item, i) => (
              <article key={i} className="py-3 first:pt-1 last:pb-1 space-y-1">
                {(item.time || item.source) && (
                  <div className="flex items-center gap-1.5 text-[11px] font-mono-tv text-[var(--rtv-text-subtle)]">
                    {item.time && (
                      <span style={{ color: accentColor }} className="font-semibold">
                        {item.time}
                      </span>
                    )}
                    {item.time && item.source && <span aria-hidden="true">·</span>}
                    {item.source && <span>{item.source}</span>}
                  </div>
                )}
                <h2
                  className={`font-display font-semibold leading-[1.22] text-[var(--rtv-text)] ${
                    large ? 'text-[16.5px]' : 'text-[15px]'
                  }`}
                >
                  {item.title}
                </h2>
                <p
                  className={`leading-[1.48] text-[var(--rtv-text-muted)] ${
                    large ? 'text-[14px]' : 'text-[13px]'
                  }`}
                >
                  {item.summary}
                </p>
                {(item.targetPage || item.link) && (
                  <div className="pt-0.5">
                    {item.targetPage ? (
                      <button
                        type="button"
                        onClick={() => onNavigate(item.targetPage!)}
                        className="inline-flex items-center gap-1 font-mono-tv text-[11.5px] font-semibold text-[var(--rtv-accent)] hover:opacity-80 transition-opacity"
                      >
                        Pag. {item.targetPage}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono-tv text-[11.5px] font-medium text-[var(--rtv-text-subtle)] hover:text-[var(--rtv-text)] transition-colors"
                        >
                          Approfondisci
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        );

      case 'weather-table':
        return (
          <div key={idx} className="space-y-1">
            <div className="grid grid-cols-[1fr_auto_auto] gap-3 pb-2 border-b border-[var(--rtv-border)] font-mono-tv text-[11px] text-[var(--rtv-text-subtle)]">
              <span>Città</span>
              <span className="text-right">Attuale</span>
              <span className="text-right w-16">Min/Max</span>
            </div>
            <div className="divide-y divide-[var(--rtv-border)]">
              {block.cities.map((c) => (
                <div
                  key={c.city}
                  className="grid grid-cols-[1fr_auto_auto] gap-3 py-2.5 items-center"
                >
                  <div className="min-w-0">
                    <div
                      className={`font-medium text-[var(--rtv-text)] truncate ${
                        large ? 'text-[15px]' : 'text-[14px]'
                      }`}
                    >
                      {c.city}
                    </div>
                    <div className="text-[11.5px] text-[var(--rtv-text-muted)] truncate">
                      {c.condition} · Pioggia {c.rainProb}%
                    </div>
                  </div>
                  <div className="font-mono-tv text-[17px] font-bold text-[var(--rtv-accent)] text-right">
                    {c.current}°
                  </div>
                  <div className="font-mono-tv text-[12px] text-[var(--rtv-text-muted)] text-right w-16">
                    {c.min}°/{c.max}°
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'currency-table':
        return (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--rtv-border)] font-mono-tv text-[11px] text-[var(--rtv-text-subtle)]">
              <span>Cambio</span>
              <span>Rif. {block.date}</span>
            </div>
            <div className="divide-y divide-[var(--rtv-border)]">
              {block.rates.map((r) => (
                <div key={r.pair} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono-tv text-[13px] font-bold text-[var(--rtv-blue)]">
                      {r.pair}
                    </span>
                    <span className="block text-[12px] text-[var(--rtv-text-muted)] truncate">
                      {r.name}
                    </span>
                  </div>
                  <span className="font-mono-tv text-[16px] font-bold text-[var(--rtv-accent)] shrink-0">
                    {r.rate}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'data-table':
        return (
          <div key={idx} className="space-y-1">
            <div className="grid grid-cols-[1fr_1.2fr_auto] gap-2 pb-2 border-b border-[var(--rtv-border)] font-mono-tv text-[11px] text-[var(--rtv-text-subtle)]">
              <span>{block.headers[0]}</span>
              <span>{block.headers[1]}</span>
              <span className="text-right">{block.headers[2]}</span>
            </div>
            <div className="divide-y divide-[var(--rtv-border)]">
              {block.rows.map((row, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[1fr_1.2fr_auto] gap-2 py-2.5 items-center text-[13px]"
                >
                  <span
                    className={`font-medium truncate ${
                      row.highlight ? 'text-[var(--rtv-accent)]' : 'text-[var(--rtv-text)]'
                    }`}
                  >
                    {row.col1}
                  </span>
                  <span className="text-[var(--rtv-text-muted)] truncate text-[12.5px]">
                    {row.col2}
                  </span>
                  <span
                    className={`font-mono-tv text-[12.5px] font-semibold text-right whitespace-nowrap ${
                      row.highlight ? 'text-[var(--rtv-accent)]' : 'text-[var(--rtv-text)]'
                    }`}
                  >
                    {row.col3}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'note':
        return (
          <div
            key={idx}
            className="rounded-xl bg-[var(--rtv-surface)] px-3.5 py-3 space-y-1"
          >
            <p
              style={{ color: accentColor }}
              className="font-mono-tv text-[11px] font-semibold"
            >
              {block.label}
            </p>
            <p className="text-[12.5px] leading-[1.48] text-[var(--rtv-text-muted)]">
              {block.text}
            </p>
            {block.linkPage && (
              <button
                type="button"
                onClick={() => onNavigate(block.linkPage!)}
                className="inline-flex items-center gap-1 pt-0.5 font-mono-tv text-[11.5px] font-semibold text-[var(--rtv-accent)]"
              >
                Apri pagina {block.linkPage}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="relative flex flex-col w-full h-full bg-[var(--rtv-bg)] text-[var(--rtv-text)] overflow-hidden select-text"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top 2px category accent strip */}
      <div
        className="h-[2.5px] w-full shrink-0 transition-colors duration-200"
        style={{ backgroundColor: accentColor }}
      />

      {/* Compact Televideo Header (48px) */}
      <header className="flex items-center justify-between gap-2 px-4 pt-safe min-h-[50px] py-1 shrink-0 border-b border-[var(--rtv-border)] bg-[var(--rtv-bg)]">
        <button
          type="button"
          onClick={() => onNavigate(100)}
          className="flex items-center gap-2.5 min-w-0 min-h-[44px] text-left group"
          title="Torna all'indice 100"
        >
          <AppIcon size={26} />
          <span className="font-display font-bold text-[14px] tracking-[-0.015em] text-[var(--rtv-text)] whitespace-nowrap shrink-0">
            Ray D Televideo
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <span className="hidden sm:inline font-mono-tv text-[11px] text-[var(--rtv-text-subtle)] mr-1">
            {clockLabel}
          </span>
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[var(--rtv-text-muted)] hover:text-[var(--rtv-accent)] hover:bg-[var(--rtv-surface)] transition-colors"
          >
            <Star
              className="w-[18px] h-[18px]"
              fill={isBookmarked ? 'var(--rtv-accent)' : 'none'}
              stroke={isBookmarked ? 'var(--rtv-accent)' : 'currentColor'}
            />
          </button>
          <button
            type="button"
            onClick={onOpenKeypad}
            aria-label="Inserisci numero di pagina"
            className="min-h-[40px] px-2 flex items-center justify-center rounded-lg hover:bg-[var(--rtv-surface)] transition-colors"
          >
            <span className="font-mono-tv text-[20px] font-bold tracking-[-0.03em] text-[var(--rtv-accent)]">
              {pageBuffer ? pageBuffer.padEnd(3, '_') : page.number}
            </span>
          </button>
        </div>
      </header>

      {/* Quiet metadata line + subpage controls */}
      <div className="flex items-center justify-between gap-2 px-4 py-2 shrink-0 border-b border-[var(--rtv-border)] text-[11px] font-mono-tv text-[var(--rtv-text-subtle)]">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span className="truncate">{page.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{page.source}</span>
          {loading && (
            <>
              <span aria-hidden="true">·</span>
              <span>Aggiorn.</span>
            </>
          )}
        </div>

        {subpage.total > 1 ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onSubpageChange((subpageIndex - 1 + subpage.total) % subpage.total)}
              aria-label="Sottopagina precedente"
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-[var(--rtv-surface)] text-[var(--rtv-text-muted)]"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[var(--rtv-text)] font-semibold px-0.5">
              {subpage.number}/{subpage.total}
            </span>
            <button
              type="button"
              onClick={() => onSubpageChange((subpageIndex + 1) % subpage.total)}
              aria-label="Sottopagina successiva"
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-[var(--rtv-surface)] text-[var(--rtv-text-muted)]"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleAutoRotate}
              aria-label={autoRotate ? 'Metti in pausa scorrimento automatico' : 'Attiva scorrimento automatico'}
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-[var(--rtv-surface)] text-[var(--rtv-text-muted)]"
            >
              {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
          </div>
        ) : (
          <span className="shrink-0">{clockLabel}</span>
        )}
      </div>

      {/* Scrollable 9:16 Teletext content canvas */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto rtv-scroll px-4 py-4"
      >
        <div
          key={`${page.number}-${subpageIndex}`}
          className="rtv-page-enter space-y-3 pb-3"
        >
          {subpage.blocks.map((block, idx) => renderBlock(block, idx))}
        </div>
      </div>

      {/* Swipe visual nudge feedback */}
      {swipeHint && (
        <div
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
            swipeHint === 'next' ? 'right-3' : 'left-3'
          } w-9 h-9 rounded-full bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] flex items-center justify-center text-[var(--rtv-accent)] opacity-90`}
        >
          {swipeHint === 'next' ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </div>
      )}

      {/* Fastext 4-color minimal contextual strip */}
      <div className="grid grid-cols-4 shrink-0 border-t border-[var(--rtv-border)] bg-[var(--rtv-bg)]">
        {page.shortcuts.map((sc) => (
          <button
            key={`${sc.color}-${sc.page}`}
            type="button"
            onClick={() => onNavigate(sc.page)}
            className="flex flex-col items-start px-2.5 py-2 min-h-[44px] hover:bg-[var(--rtv-surface)] transition-colors text-left"
          >
            <span
              className="w-full h-[2.5px] mb-1.5 rounded-full opacity-90"
              style={{ backgroundColor: SHORTCUT_COLOR[sc.color] }}
            />
            <span className="text-[11px] font-medium text-[var(--rtv-text)] truncate w-full leading-none">
              {sc.label}
            </span>
          </button>
        ))}
      </div>

      {/* Optional subtle CRT scanline texture */}
      {scanlines && <div className="rtv-scanlines absolute inset-0 z-10" />}

      {/* Live 3-digit typing overlay when entering a page number */}
      {pageBuffer.length > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center">
          <div className="px-4 py-2 rounded-xl bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] shadow-lg">
            <span className="font-mono-tv text-[11px] text-[var(--rtv-text-subtle)] block text-center">
              Vai a pagina
            </span>
            <span className="font-mono-tv text-[28px] font-bold tracking-[0.2em] text-[var(--rtv-accent)] block text-center leading-tight">
              {pageBuffer.padEnd(3, '_')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
