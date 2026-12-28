import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  FileImage,
  FileText,
  Loader2,
  Share2,
  X,
} from 'lucide-react';
import { TeletextPage, TeletextTheme } from '../types/televideo';
import {
  downloadPagePdf,
  downloadPagePng,
  PdfPaperFormat,
  renderPageToCanvas,
  sharePagePng,
} from '../utils/exportPage';

interface ExportSheetProps {
  page: TeletextPage;
  subpageIndex: number;
  theme: TeletextTheme;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function ExportSheet({
  page,
  subpageIndex,
  theme,
  onClose,
  onNotify,
}: ExportSheetProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pdfFormat, setPdfFormat] = useState<PdfPaperFormat>('9:16');
  const [exporting, setExporting] = useState<'png' | 'pdf' | 'share' | null>(null);
  const [doneType, setDoneType] = useState<'png' | 'pdf' | 'share' | null>(null);

  useEffect(() => {
    let active = true;
    renderPageToCanvas(page, subpageIndex, theme)
      .then((canvas) => {
        if (active) {
          setPreviewUrl(canvas.toDataURL('image/png', 0.85));
        }
      })
      .catch(() => {
        if (active) setPreviewUrl(null);
      });

    return () => {
      active = false;
    };
  }, [page, subpageIndex, theme]);

  const handleExportPng = async () => {
    setExporting('png');
    try {
      const { filename } = await downloadPagePng(page, subpageIndex, theme);
      setDoneType('png');
      onNotify(`Salvata immagine ${filename}`);
      window.setTimeout(() => setDoneType(null), 2000);
    } catch {
      onNotify('Impossibile generare immagine PNG.');
    } finally {
      setExporting(null);
    }
  };

  const handleExportPdf = async () => {
    setExporting('pdf');
    try {
      const filename = await downloadPagePdf(page, subpageIndex, theme, pdfFormat);
      setDoneType('pdf');
      onNotify(`Salvato PDF ${filename}`);
      window.setTimeout(() => setDoneType(null), 2000);
    } catch {
      onNotify('Impossibile generare documento PDF.');
    } finally {
      setExporting(null);
    }
  };

  const handleShare = async () => {
    setExporting('share');
    try {
      const result = await sharePagePng(page, subpageIndex, theme);
      setDoneType('share');
      onNotify(result === 'shared' ? 'Pagina condivisa' : 'Immagine scaricata per la condivisione');
      window.setTimeout(() => setDoneType(null), 2000);
    } catch {
      onNotify('Condivisione non riuscita.');
    } finally {
      setExporting(null);
    }
  };

  const sub = page.subpages[subpageIndex] || page.subpages[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="rtv-sheet-enter w-full sm:max-w-[440px] rounded-t-3xl sm:rounded-2xl bg-[var(--rtv-surface)] border border-[var(--rtv-border-strong)] p-5 pb-safe max-h-[92dvh] overflow-y-auto rtv-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[var(--rtv-border-strong)] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--rtv-border)]">
          <div>
            <h2 className="font-display font-bold text-[18px] text-[var(--rtv-text)]">
              Salva pagina {page.number}
            </h2>
            <p className="text-[12.5px] text-[var(--rtv-text-muted)] mt-0.5">
              {page.title}
              {sub.total > 1 ? ` · Sottopagina ${sub.number}/${sub.total}` : ''} · 1080×1920
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra salvataggio"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[var(--rtv-text-muted)] hover:bg-[var(--rtv-surface-hover)] hover:text-[var(--rtv-text)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live 9:16 preview */}
        <div className="py-4 flex justify-center">
          <div className="relative aspect-[9/16] w-[156px] rounded-xl overflow-hidden border border-[var(--rtv-border-strong)] bg-[var(--rtv-bg)]">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`Anteprima pagina ${page.number}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[var(--rtv-text-subtle)]">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            )}
          </div>
        </div>

        {/* PDF Format toggle */}
        <div className="mb-4">
          <p className="font-mono-tv text-[11px] text-[var(--rtv-text-subtle)] mb-2">
            Formato PDF
          </p>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--rtv-bg)] border border-[var(--rtv-border)]">
            <button
              type="button"
              onClick={() => setPdfFormat('9:16')}
              className={`min-h-[38px] rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                pdfFormat === '9:16'
                  ? 'bg-[var(--rtv-surface-hover)] text-[var(--rtv-text)]'
                  : 'text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)]'
              }`}
            >
              9:16 Mobile
            </button>
            <button
              type="button"
              onClick={() => setPdfFormat('a4')}
              className={`min-h-[38px] rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                pdfFormat === 'a4'
                  ? 'bg-[var(--rtv-surface-hover)] text-[var(--rtv-text)]'
                  : 'text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)]'
              }`}
            >
              A4 Stampa
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleExportPng}
            disabled={exporting !== null}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[var(--rtv-accent)] text-[var(--rtv-accent-ink)] font-semibold text-[14px] flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition disabled:opacity-60"
          >
            {exporting === 'png' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : doneType === 'png' ? (
              <Check className="w-4 h-4" />
            ) : (
              <FileImage className="w-4 h-4" />
            )}
            <span>Scarica Immagine PNG</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exporting !== null}
            className="w-full min-h-[48px] px-4 rounded-xl border border-[var(--rtv-border-strong)] bg-[var(--rtv-bg)] text-[var(--rtv-text)] font-semibold text-[14px] flex items-center justify-center gap-2 hover:bg-[var(--rtv-surface-hover)] active:scale-[0.99] transition disabled:opacity-60"
          >
            {exporting === 'pdf' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : doneType === 'pdf' ? (
              <Check className="w-4 h-4" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            <span>Scarica PDF ({pdfFormat === 'a4' ? 'A4' : '9:16'})</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            disabled={exporting !== null}
            className="w-full min-h-[44px] px-4 rounded-xl text-[var(--rtv-text-muted)] hover:text-[var(--rtv-text)] hover:bg-[var(--rtv-surface-hover)] font-medium text-[13px] flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {exporting === 'share' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : doneType === 'share' ? (
              <Check className="w-4 h-4" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            <span>Condividi immagine</span>
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-[var(--rtv-text-subtle)] flex items-center justify-center gap-1.5">
          <Download className="w-3 h-3" />
          Tema attivo: {theme === 'notte' ? 'Notte' : theme === 'carta' ? 'Carta' : 'Classico'}
        </p>
      </div>
    </div>
  );
}
