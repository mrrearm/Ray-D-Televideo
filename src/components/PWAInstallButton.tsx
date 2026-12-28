import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppIcon } from './AppIcon';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`${
          compact ? 'min-h-[38px] px-3 text-[12px]' : 'w-full min-h-[44px] px-4 text-[13.5px]'
        } rounded-xl bg-[var(--rtv-accent)] text-[var(--rtv-accent-ink)] font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition whitespace-nowrap`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Installa Ray D Televideo</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`${
            compact ? 'min-h-[38px] px-3 text-[12px]' : 'w-full min-h-[44px] px-4 text-[13px]'
          } rounded-xl border border-[var(--rtv-border-strong)] bg-[var(--rtv-bg)] text-[var(--rtv-text)] font-medium flex items-center justify-center gap-2 hover:bg-[var(--rtv-surface-hover)] transition whitespace-nowrap`}
        >
          <Share className="w-4 h-4 shrink-0" />
          <span>Installa su iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AppIcon size={40} />
                  <div>
                    <h3 className="font-display font-bold text-[16px] text-[var(--rtv-text)]">
                      Aggiungi a Home
                    </h3>
                    <p className="text-[12px] text-[var(--rtv-text-muted)]">
                      Ray D Televideo su iOS
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Chiudi istruzioni"
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2.5 text-[13.5px] leading-[1.45] text-[var(--rtv-text-muted)]">
                <li>
                  1. Tocca il pulsante <strong className="text-[var(--rtv-text)]">Condividi</strong> nella barra di Safari.
                </li>
                <li>
                  2. Scorri verso il basso e seleziona{' '}
                  <strong className="text-[var(--rtv-text)]">Aggiungi alla schermata Home</strong>.
                </li>
                <li>
                  3. Conferma per aprire Ray D Televideo a schermo intero come una vera app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[var(--rtv-bg)] border border-[var(--rtv-border-strong)] text-[var(--rtv-text)] font-medium text-[13.5px]"
              >
                Ho capito
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
