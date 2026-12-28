import {
  Globe,
  Maximize2,
  Minimize2,
  RefreshCw,
  Star,
  X,
} from 'lucide-react';
import { AppPreferences, TeletextPage } from '../types/televideo';
import { THEME_LIST } from '../utils/themes';
import { AppIcon } from './AppIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface MenuSheetProps {
  pages: TeletextPage[];
  currentPageNumber: number;
  bookmarks: number[];
  preferences: AppPreferences;
  isFullscreen: boolean;
  liveSources: string[];
  refreshing: boolean;
  onNavigate: (pageNumber: number) => void;
  onUpdatePreferences: (patch: Partial<AppPreferences>) => void;
  onToggleFullscreen: () => void;
  onRefresh: () => void;
  onOpenRaiOriginal: (pageNumber: number) => void;
  onClose: () => void;
}

export function MenuSheet({
  pages,
  currentPageNumber,
  bookmarks,
  preferences,
  isFullscreen,
  liveSources,
  refreshing,
  onNavigate,
  onUpdatePreferences,
  onToggleFullscreen,
  onRefresh,
  onOpenRaiOriginal,
  onClose,
}: MenuSheetProps) {
  const handleSelectPage = (pageNumber: number) => {
    onNavigate(pageNumber);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="rtv-sheet-enter w-full sm:max-w-[440px] rounded-t-3xl sm:rounded-2xl bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] p-5 pb-safe max-h-[88dvh] overflow-y-auto rtv-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[var(--rtv-border-strong)] rounded-full mx-auto mb-3 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--rtv-border)]">
          <div className="flex items-center gap-3 min-w-0">
            <AppIcon size={38} />
            <div className="min-w-0">
              <h2 className="font-display font-bold text-[17px] text-[var(--rtv-text)] truncate">
                Ray D Televideo
              </h2>
              <p className="text-[11.5px] text-[var(--rtv-text-subtle)] truncate">
                {liveSources.length > 0
                  ? `Fonti live: ${liveSources.join(' · ')}`
                  : 'Modalità lettura locale'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi menu"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)] hover:text-[var(--rtv-text)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Display & Actions */}
        <div className="py-4 space-y-4 border-b border-[var(--rtv-border)]">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-mono-tv text-[11px] text-[var(--rtv-text-subtle)]">
                Tema grafico ({THEME_LIST.length})
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {THEME_LIST.map((t) => {
                const active = preferences.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdatePreferences({ theme: t.id })}
                    aria-pressed={active}
                    className={`min-h-[38px] px-2.5 rounded-xl border text-[12px] font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[var(--rtv-accent)] bg-[var(--rtv-bg)] text-[var(--rtv-accent)]'
                        : 'border-[var(--rtv-border)] bg-[var(--rtv-bg)]/60 text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)] hover:text-[var(--rtv-text)]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border flex items-center justify-center"
                      style={{
                        backgroundColor: t.bg,
                        borderColor: active ? t.accent : 'rgba(128,128,128,0.45)',
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: t.accent }}
                      />
                    </span>
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({
                  fontScale: preferences.fontScale === 'normale' ? 'grande' : 'normale',
                })
              }
              className="min-h-[42px] px-2 rounded-xl border border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[12px] font-medium text-[var(--rtv-text)] hover:bg-[var(--rtv-surface-hover)] transition-colors whitespace-nowrap"
            >
              Testo: {preferences.fontScale === 'grande' ? 'Gr.' : 'Nor.'}
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ scanlines: !preferences.scanlines })}
              className="min-h-[42px] px-2 rounded-xl border border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[12px] font-medium text-[var(--rtv-text)] hover:bg-[var(--rtv-surface-hover)] transition-colors whitespace-nowrap"
            >
              Linee: {preferences.scanlines ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ autoSync: !preferences.autoSync })}
              className={`min-h-[42px] px-2 rounded-xl border text-[12px] font-medium transition-colors whitespace-nowrap ${
                preferences.autoSync
                  ? 'border-[var(--rtv-accent)]/40 bg-[var(--rtv-bg)] text-[var(--rtv-accent)]'
                  : 'border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[var(--rtv-text-muted)]'
              }`}
            >
              Auto: {preferences.autoSync ? 'On' : 'Off'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onToggleFullscreen();
                onClose();
              }}
              className="min-h-[42px] px-3 rounded-xl border border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[12.5px] font-medium text-[var(--rtv-text)] hover:bg-[var(--rtv-surface-hover)] flex items-center justify-center gap-2 transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
              <span>{isFullscreen ? 'Riduci' : 'Schermo intero'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onRefresh();
                onClose();
              }}
              disabled={refreshing}
              className="min-h-[42px] px-3 rounded-xl border border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[12.5px] font-medium text-[var(--rtv-text)] hover:bg-[var(--rtv-surface-hover)] flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Aggiorna</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenRaiOriginal(currentPageNumber);
              onClose();
            }}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--rtv-border)] bg-[var(--rtv-bg)] text-[12.5px] font-medium text-[var(--rtv-text)] hover:bg-[var(--rtv-surface-hover)] flex items-center justify-center gap-2 transition-colors"
          >
            <Globe className="w-4 h-4 text-[var(--rtv-accent)]" />
            <span>Apri pag. {currentPageNumber} su Rai originale</span>
          </button>

          <PWAInstallButton />
        </div>

        {/* Bookmarks */}
        {bookmarks.length > 0 && (
          <div className="py-4 border-b border-[var(--rtv-border)]">
            <div className="flex items-center justify-between mb-2">
              <p className="font-mono-tv text-[11px] text-[var(--rtv-text-subtle)]">
                Preferiti ({bookmarks.length})
              </p>
              <button
                type="button"
                onClick={() => handleSelectPage(800)}
                className="font-mono-tv text-[11px] text-[var(--rtv-accent)] hover:opacity-80"
              >
                Pag. 800
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {bookmarks.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleSelectPage(num)}
                  className="min-h-[36px] px-3 rounded-lg bg-[var(--rtv-bg)] border border-[var(--rtv-border)] font-mono-tv text-[12.5px] font-semibold text-[var(--rtv-accent)] flex items-center gap-1.5 hover:bg-[var(--rtv-surface-hover)]"
                >
                  <Star className="w-3 h-3" fill="var(--rtv-accent)" />
                  {num}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Complete Page Index */}
        <div className="pt-4">
          <p className="font-mono-tv text-[11px] text-[var(--rtv-text-subtle)] mb-2">
            Tutte le pagine
          </p>
          <div className="divide-y divide-[var(--rtv-border)]">
            {pages.map((p) => {
              const active = p.number === currentPageNumber;
              return (
                <button
                  key={p.number}
                  type="button"
                  onClick={() => handleSelectPage(p.number)}
                  className={`w-full min-h-[44px] px-2 -mx-2 flex items-center justify-between gap-3 rounded-lg text-left transition-colors ${
                    active
                      ? 'bg-[var(--rtv-surface-hover)] text-[var(--rtv-text)]'
                      : 'hover:bg-[var(--rtv-surface-hover)] text-[var(--rtv-text-muted)]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono-tv text-[13px] font-bold w-9 shrink-0 ${
                        active ? 'text-[var(--rtv-accent)]' : 'text-[var(--rtv-text-subtle)]'
                      }`}
                    >
                      {p.number}
                    </span>
                    <span className="text-[14px] font-medium text-[var(--rtv-text)] truncate">
                      {p.title}
                    </span>
                  </span>
                  <span className="text-[11.5px] text-[var(--rtv-text-subtle)] shrink-0">
                    {p.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
