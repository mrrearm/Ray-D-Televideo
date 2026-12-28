import { Delete, CornerDownLeft, X } from 'lucide-react';

interface NumericKeypadProps {
  buffer: string;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onQuickJump: (page: number) => void;
  compact?: boolean;
  onClose?: () => void;
}

const QUICK_PAGES = [
  { page: 100, label: 'Indice' },
  { page: 101, label: "Ultim'Ora" },
  { page: 203, label: 'Serie A' },
  { page: 500, label: 'Prog. TV' },
  { page: 576, label: 'Oroscopo' },
  { page: 700, label: 'Meteo' },
];

export function NumericKeypad({
  buffer,
  onDigit,
  onBackspace,
  onClear,
  onSubmit,
  onQuickJump,
  compact = false,
  onClose,
}: NumericKeypadProps) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-[16px] text-[var(--rtv-text)]">
              Vai a pagina
            </h2>
            <p className="text-[12px] text-[var(--rtv-text-muted)]">
              Digita un numero di 3 cifre
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi tastierino"
              className="w-11 h-11 flex items-center justify-center rounded-xl text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)] hover:text-[var(--rtv-text)]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      )}

      {/* Numeric display readout */}
      <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--rtv-bg)] border border-[var(--rtv-border-strong)]">
        <span className="font-mono-tv text-[12px] text-[var(--rtv-text-subtle)]">
          Pagina
        </span>
        <span className="font-mono-tv text-[28px] font-bold tracking-[0.22em] text-[var(--rtv-accent)] leading-none">
          {buffer ? buffer.padEnd(3, '_') : '---'}
        </span>
        <button
          type="button"
          onClick={onClear}
          disabled={!buffer}
          className="font-mono-tv text-[11px] font-medium text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] disabled:opacity-30 min-w-[36px] min-h-[32px]"
        >
          Reset
        </button>
      </div>

      {/* Keypad grid */}
      <div className="grid grid-cols-3 gap-2">
        {keys.map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => onDigit(digit)}
            className={`${
              compact ? 'h-11 text-[17px]' : 'h-13 text-[20px]'
            } rounded-xl bg-[var(--rtv-surface-hover)] hover:border-[var(--rtv-border-strong)] border border-[var(--rtv-border)] font-mono-tv font-semibold text-[var(--rtv-text)] active:scale-[0.96] transition-transform`}
          >
            {digit}
          </button>
        ))}

        <button
          type="button"
          onClick={onBackspace}
          aria-label="Cancella cifra"
          className={`${
            compact ? 'h-11' : 'h-13'
          } rounded-xl bg-[var(--rtv-surface)] border border-[var(--rtv-border)] flex items-center justify-center text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] active:scale-[0.96] transition-transform`}
        >
          <Delete className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onDigit('0')}
          className={`${
            compact ? 'h-11 text-[17px]' : 'h-13 text-[20px]'
          } rounded-xl bg-[var(--rtv-surface-hover)] hover:border-[var(--rtv-border-strong)] border border-[var(--rtv-border)] font-mono-tv font-semibold text-[var(--rtv-text)] active:scale-[0.96] transition-transform`}
        >
          0
        </button>

        <button
          type="button"
          onClick={onSubmit}
          aria-label="Conferma pagina"
          disabled={buffer.length === 0}
          className={`${
            compact ? 'h-11' : 'h-13'
          } rounded-xl bg-[var(--rtv-accent)] text-[var(--rtv-accent-ink)] font-semibold flex items-center justify-center disabled:opacity-35 active:scale-[0.96] transition-transform`}
        >
          <CornerDownLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Quick section buttons */}
      <div className="grid grid-cols-3 gap-1.5 pt-1">
        {QUICK_PAGES.map((item) => (
          <button
            key={item.page}
            type="button"
            onClick={() => onQuickJump(item.page)}
            className="min-h-[38px] px-2 rounded-lg border border-[var(--rtv-border)] bg-[var(--rtv-bg)] hover:bg-[var(--rtv-surface-hover)] flex items-center justify-center gap-1.5 text-[11.5px] transition-colors whitespace-nowrap"
          >
            <span className="font-mono-tv font-bold text-[var(--rtv-accent)]">
              {item.page}
            </span>
            <span className="text-[var(--rtv-text-muted)] truncate">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
