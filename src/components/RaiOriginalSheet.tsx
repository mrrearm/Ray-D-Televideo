import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';

interface RaiOriginalSheetProps {
  pageNumber: number;
  onChangePage: (pageNumber: number) => void;
  onClose: () => void;
}

const RAI_QUICK_PAGES = [
  { num: 401, label: '401 Camera' },
  { num: 419, label: '419 ISTAT' },
  { num: 480, label: '480 Consumi' },
  { num: 590, label: '590 Lotto' },
  { num: 100, label: '100 Rai' },
];

export function RaiOriginalSheet({
  pageNumber,
  onChangePage,
  onClose,
}: RaiOriginalSheetProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const safePage = Math.max(100, Math.min(899, pageNumber));
  const targetUrl = `https://www.televideo.rai.it/televideo/pub/pagina.jsp?p=${safePage}`;

  useEffect(() => {
    setLoading(true);
  }, [safePage, reloadKey]);

  const handleStep = (delta: number) => {
    const next = Math.max(100, Math.min(899, safePage + delta));
    onChangePage(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="rtv-sheet-enter w-full h-full sm:h-[90dvh] sm:max-w-[520px] flex flex-col bg-[var(--rtv-bg)] sm:rounded-2xl border-0 sm:border border-[var(--rtv-border-strong)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header respecting Android top safe area */}
        <div className="pt-safe px-3 pb-2.5 border-b border-[var(--rtv-border)] bg-[var(--rtv-surface)] shrink-0">
          <div className="flex items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Pagina Rai precedente"
                className="w-9 h-9 rounded-lg border border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] flex items-center justify-center shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono-tv text-[14px] font-bold text-[var(--rtv-accent)] px-1.5 shrink-0">
                {safePage}
              </span>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Pagina Rai successiva"
                className="w-9 h-9 rounded-lg border border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] flex items-center justify-center shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="min-w-0 ml-1">
                <p className="font-display font-bold text-[13.5px] text-[var(--rtv-text)] truncate leading-tight">
                  Televideo Rai originale
                </p>
                <p className="text-[10.5px] text-[var(--rtv-text-subtle)] truncate">
                  Vista web diretta · Pag. senza feed
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                aria-label="Ricarica pagina Rai"
                className="w-9 h-9 rounded-lg text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)] hover:text-[var(--rtv-text)] flex items-center justify-center"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Apri nel browser"
                className="w-9 h-9 rounded-lg text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)] hover:text-[var(--rtv-text)] flex items-center justify-center"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onClose}
                aria-label="Chiudi vista Rai originale"
                className="w-9 h-9 rounded-lg text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)] hover:text-[var(--rtv-text)] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Classic Rai-only shortcuts */}
          <div className="flex items-center gap-1.5 overflow-x-auto rtv-scroll pt-2">
            {RAI_QUICK_PAGES.map((item) => {
              const active = safePage === item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => onChangePage(item.num)}
                  className={`min-h-[30px] px-2.5 rounded-lg border font-mono-tv text-[11px] whitespace-nowrap transition-colors shrink-0 ${
                    active
                      ? 'border-[var(--rtv-accent)] bg-[var(--rtv-bg)] text-[var(--rtv-accent)]'
                      : 'border-[var(--rtv-border)] bg-[var(--rtv-bg)]/60 text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Embedded Televideo Rai iframe */}
        <div className="relative flex-1 min-h-0 bg-white">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--rtv-bg)] text-[var(--rtv-text-muted)]">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--rtv-accent)]" />
              <span className="font-mono-tv text-[12px]">
                Caricamento pagina {safePage} Rai…
              </span>
            </div>
          )}
          <iframe
            key={`${safePage}-${reloadKey}`}
            src={targetUrl}
            title={`Televideo Rai pagina ${safePage}`}
            onLoad={() => setLoading(false)}
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            className="w-full h-full border-0"
          />
        </div>

        {/* Compact footer note respecting Android bottom safe area */}
        <div className="px-3 pt-2 pb-safe border-t border-[var(--rtv-border)] bg-[var(--rtv-surface)] flex items-center justify-between gap-2 shrink-0">
          <p className="text-[10.5px] text-[var(--rtv-text-subtle)] truncate pb-1">
            Temi ed export PNG/PDF attivi sulle 92 pagine live native.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[34px] px-3 mb-1 rounded-lg bg-[var(--rtv-accent)] text-[var(--rtv-accent-ink)] text-[11.5px] font-semibold shrink-0"
          >
            Torna all'app
          </button>
        </div>
      </div>
    </div>
  );
}
