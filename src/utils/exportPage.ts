import { jsPDF } from 'jspdf';
import rayDIconUrl from '../assets/images/ray_d_icon_1798449191530.jpg';
import { AccentKey, TeletextPage, TeletextTheme } from '../types/televideo';

export type PdfPaperFormat = '9:16' | 'a4';

interface ExportPalette {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  subtle: string;
  accent: string;
  accentInk: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  cyan: string;
}

const EXPORT_PALETTES: Record<TeletextTheme, ExportPalette> = {
  notte: {
    bg: '#0B0D10',
    surface: '#12161C',
    border: 'rgba(244, 244, 240, 0.12)',
    text: '#F4F4F0',
    muted: '#9BA5B4',
    subtle: '#707987',
    accent: '#F5C518',
    accentInk: '#0B0D10',
    red: '#F05A5A',
    green: '#38C98A',
    yellow: '#F5C518',
    blue: '#5CA4F5',
    cyan: '#4CD4E0',
  },
  carta: {
    bg: '#F6F5F0',
    surface: '#ECEAE2',
    border: 'rgba(20, 23, 26, 0.12)',
    text: '#14171A',
    muted: '#4B525A',
    subtle: '#6E757D',
    accent: '#C83E2B',
    accentInk: '#FFFFFF',
    red: '#C83E2B',
    green: '#1C7C54',
    yellow: '#A36A00',
    blue: '#1D5CA3',
    cyan: '#0E6F7A',
  },
  classico: {
    bg: '#040812',
    surface: '#0A1224',
    border: 'rgba(255, 225, 77, 0.2)',
    text: '#F5F7FC',
    muted: '#B0C2E2',
    subtle: '#7A91BA',
    accent: '#FFE14D',
    accentInk: '#040812',
    red: '#FF5C5C',
    green: '#38E4AE',
    yellow: '#FFE14D',
    blue: '#5EA8FF',
    cyan: '#48E5F5',
  },
  smeraldo: {
    bg: '#071411',
    surface: '#0D211C',
    border: 'rgba(52, 211, 153, 0.18)',
    text: '#ECF8F3',
    muted: '#98BFB2',
    subtle: '#628F80',
    accent: '#34D399',
    accentInk: '#04120E',
    red: '#FB7185',
    green: '#34D399',
    yellow: '#FACC15',
    blue: '#60A5FA',
    cyan: '#2DD4BF',
  },
  ambra: {
    bg: '#120D06',
    surface: '#1C1409',
    border: 'rgba(255, 174, 51, 0.2)',
    text: '#FFEED2',
    muted: '#C9A672',
    subtle: '#8F7248',
    accent: '#FFAE33',
    accentInk: '#120D06',
    red: '#FF6B57',
    green: '#9DD977',
    yellow: '#FFAE33',
    blue: '#F0C27D',
    cyan: '#F59E0B',
  },
  bordeaux: {
    bg: '#16090E',
    surface: '#231018',
    border: 'rgba(244, 184, 96, 0.18)',
    text: '#FAF1F3',
    muted: '#CAA3AE',
    subtle: '#966F7A',
    accent: '#F4B860',
    accentInk: '#16090E',
    red: '#FF6B81',
    green: '#4ADE80',
    yellow: '#F4B860',
    blue: '#93C5FD',
    cyan: '#5EEAD4',
  },
  oceano: {
    bg: '#06101A',
    surface: '#0C1B2B',
    border: 'rgba(56, 189, 248, 0.2)',
    text: '#EEF7FF',
    muted: '#93B7D4',
    subtle: '#5C83A3',
    accent: '#38BDF8',
    accentInk: '#04101A',
    red: '#FB7185',
    green: '#2DD4BF',
    yellow: '#FBBF24',
    blue: '#38BDF8',
    cyan: '#22D3EE',
  },
  lavanda: {
    bg: '#120D1B',
    surface: '#1C1429',
    border: 'rgba(192, 132, 252, 0.2)',
    text: '#F5F0FF',
    muted: '#B8A5D4',
    subtle: '#826EA3',
    accent: '#C084FC',
    accentInk: '#120D1B',
    red: '#F472B6',
    green: '#4ADE80',
    yellow: '#FCD34D',
    blue: '#818CF8',
    cyan: '#38BDF8',
  },
  seppia: {
    bg: '#F3EADB',
    surface: '#EAE0CD',
    border: 'rgba(58, 40, 22, 0.16)',
    text: '#2A1D10',
    muted: '#5C452E',
    subtle: '#7D6449',
    accent: '#8C4A1C',
    accentInk: '#FFFAF2',
    red: '#A33327',
    green: '#2C6A43',
    yellow: '#8F5C00',
    blue: '#235080',
    cyan: '#18646E',
  },
  grafite: {
    bg: '#14171C',
    surface: '#1E222A',
    border: 'rgba(241, 245, 249, 0.14)',
    text: '#F1F5F9',
    muted: '#9AA5B4',
    subtle: '#6D7787',
    accent: '#FB7185',
    accentInk: '#14171C',
    red: '#FB7185',
    green: '#34D399',
    yellow: '#FBBF24',
    blue: '#60A5FA',
    cyan: '#22D3EE',
  },
};

function getAccentColor(accent: AccentKey, p: ExportPalette): string {
  switch (accent) {
    case 'red':
      return p.red;
    case 'green':
      return p.green;
    case 'blue':
      return p.blue;
    case 'cyan':
      return p.cyan;
    case 'amber':
      return p.accent;
    default:
      return p.text;
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderPageToCanvas(
  page: TeletextPage,
  subpageIndex: number,
  theme: TeletextTheme,
  iconSrc = rayDIconUrl
): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D non disponibile');

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with loaded fonts
    }
  }

  const p = EXPORT_PALETTES[theme];
  const subpage = page.subpages[subpageIndex] || page.subpages[0];
  const accentHex = getAccentColor(page.accent, p);
  const padX = 72;
  const innerW = W - padX * 2;
  const bottomLimit = H - 180;

  // Full background
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top accent hairline
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, W, 10);

  // Header bar
  const icon = await loadImage(iconSrc);
  let headerLeft = padX;
  if (icon) {
    ctx.save();
    drawRoundedRect(ctx, padX, 58, 68, 68, 16);
    ctx.clip();
    ctx.drawImage(icon, padX, 58, 68, 68);
    ctx.restore();
    headerLeft = padX + 88;
  }

  ctx.fillStyle = p.text;
  ctx.font = '700 30px "Archivo", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText('Ray D Televideo', headerLeft, 64);

  ctx.fillStyle = p.muted;
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  const nowStr = new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(new Date())
    .replace(/\./g, '');
  ctx.fillText(`${page.category} · ${nowStr}`, headerLeft, 102);

  // Right page number block
  const pageNumText = String(page.number);
  ctx.fillStyle = p.accent;
  ctx.font = '700 66px "IBM Plex Mono", monospace';
  const numW = ctx.measureText(pageNumText).width;
  ctx.fillText(pageNumText, W - padX - numW, 56);

  if (subpage.total > 1) {
    const subLabel = `${subpage.number}/${subpage.total}`;
    ctx.fillStyle = p.muted;
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    const subW = ctx.measureText(subLabel).width;
    ctx.fillText(subLabel, W - padX - subW, 128);
  }

  // Divider below header
  let y = 172;
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(W - padX, y);
  ctx.stroke();

  y += 48;

  // Render blocks
  for (const block of subpage.blocks) {
    if (y > bottomLimit - 60) break;

    if (block.type === 'kicker') {
      ctx.fillStyle = accentHex;
      ctx.font = '600 24px "IBM Plex Mono", monospace';
      ctx.fillText(block.text, padX, y);
      y += 48;
    } else if (block.type === 'headline') {
      const size = block.size === 'lg' ? 56 : 44;
      const lineH = block.size === 'lg' ? 68 : 54;
      ctx.fillStyle = p.text;
      ctx.font = `700 ${size}px "Archivo", sans-serif`;
      const lines = wrapText(ctx, block.text, innerW).slice(0, 4);
      for (const line of lines) {
        if (y + lineH > bottomLimit) break;
        ctx.fillText(line, padX, y);
        y += lineH;
      }
      y += 22;
    } else if (block.type === 'lead') {
      ctx.fillStyle = p.muted;
      ctx.font = '400 32px "DM Sans", sans-serif';
      const lines = wrapText(ctx, block.text, innerW).slice(0, 5);
      for (const line of lines) {
        if (y + 46 > bottomLimit) break;
        ctx.fillText(line, padX, y);
        y += 46;
      }
      y += 26;
    } else if (block.type === 'paragraph') {
      ctx.fillStyle = p.text;
      ctx.font = '400 30px "DM Sans", sans-serif';
      const lines = wrapText(ctx, block.text, innerW).slice(0, 7);
      for (const line of lines) {
        if (y + 44 > bottomLimit) break;
        ctx.fillText(line, padX, y);
        y += 44;
      }
      y += 24;
    } else if (block.type === 'divider') {
      y += 10;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(W - padX, y);
      ctx.stroke();
      y += 34;
    } else if (block.type === 'index') {
      if (block.title) {
        ctx.fillStyle = p.subtle;
        ctx.font = '600 22px "IBM Plex Mono", monospace';
        ctx.fillText(block.title, padX, y);
        y += 42;
      }
      for (const item of block.items) {
        if (y + 68 > bottomLimit) break;
        const itemColor = item.accent ? getAccentColor(item.accent, p) : p.accent;
        ctx.fillStyle = itemColor;
        ctx.font = '700 30px "IBM Plex Mono", monospace';
        ctx.fillText(String(item.page), padX, y);

        ctx.fillStyle = p.text;
        ctx.font = '600 30px "DM Sans", sans-serif';
        ctx.fillText(item.label, padX + 94, y);

        if (item.detail) {
          ctx.fillStyle = p.muted;
          ctx.font = '400 24px "DM Sans", sans-serif';
          const detailW = ctx.measureText(item.detail).width;
          ctx.fillText(item.detail, W - padX - detailW, y + 4);
        }

        y += 50;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(W - padX, y);
        ctx.stroke();
        y += 18;
      }
      y += 12;
    } else if (block.type === 'news-list') {
      for (const item of block.items) {
        if (y + 110 > bottomLimit) break;
        if (item.time) {
          ctx.fillStyle = accentHex;
          ctx.font = '600 22px "IBM Plex Mono", monospace';
          ctx.fillText(item.time, padX, y);
          if (item.source) {
            ctx.fillStyle = p.subtle;
            ctx.fillText(`· ${item.source}`, padX + 86, y);
          }
          y += 34;
        }
        ctx.fillStyle = p.text;
        ctx.font = '700 33px "Archivo", sans-serif';
        const titleLines = wrapText(ctx, item.title, innerW).slice(0, 2);
        for (const tl of titleLines) {
          if (y + 42 > bottomLimit) break;
          ctx.fillText(tl, padX, y);
          y += 42;
        }
        ctx.fillStyle = p.muted;
        ctx.font = '400 26px "DM Sans", sans-serif';
        const sumLines = wrapText(ctx, item.summary, innerW).slice(0, 2);
        for (const sl of sumLines) {
          if (y + 36 > bottomLimit) break;
          ctx.fillText(sl, padX, y);
          y += 36;
        }
        y += 22;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(W - padX, y);
        ctx.stroke();
        y += 26;
      }
    } else if (block.type === 'weather-table') {
      // Column headers
      ctx.fillStyle = p.subtle;
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.fillText('Città', padX, y);
      ctx.fillText('Condizione', padX + 250, y);
      const rightLabel = 'Att.  Min/Max';
      ctx.fillText(rightLabel, W - padX - ctx.measureText(rightLabel).width, y);
      y += 40;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(W - padX, y);
      ctx.stroke();
      y += 22;

      for (const c of block.cities) {
        if (y + 72 > bottomLimit) break;
        ctx.fillStyle = p.text;
        ctx.font = '600 30px "DM Sans", sans-serif';
        ctx.fillText(c.city, padX, y);

        ctx.fillStyle = p.muted;
        ctx.font = '400 25px "DM Sans", sans-serif';
        ctx.fillText(c.condition, padX + 250, y + 4);

        const tempStr = `${c.current}°   ${c.min}°/${c.max}°`;
        ctx.fillStyle = p.accent;
        ctx.font = '600 28px "IBM Plex Mono", monospace';
        ctx.fillText(tempStr, W - padX - ctx.measureText(tempStr).width, y + 2);

        y += 54;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(W - padX, y);
        ctx.stroke();
        y += 22;
      }
    } else if (block.type === 'currency-table') {
      ctx.fillStyle = p.subtle;
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.fillText('Coppia', padX, y);
      ctx.fillText('Valuta', padX + 230, y);
      ctx.fillText('Tasso BCE', W - padX - ctx.measureText('Tasso BCE').width, y);
      y += 40;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(W - padX, y);
      ctx.stroke();
      y += 24;

      for (const r of block.rates) {
        if (y + 70 > bottomLimit) break;
        ctx.fillStyle = p.blue;
        ctx.font = '700 29px "IBM Plex Mono", monospace';
        ctx.fillText(r.pair, padX, y);

        ctx.fillStyle = p.text;
        ctx.font = '400 27px "DM Sans", sans-serif';
        ctx.fillText(r.name, padX + 230, y + 2);

        ctx.fillStyle = p.accent;
        ctx.font = '700 30px "IBM Plex Mono", monospace';
        ctx.fillText(r.rate, W - padX - ctx.measureText(r.rate).width, y);

        y += 52;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(W - padX, y);
        ctx.stroke();
        y += 22;
      }
    } else if (block.type === 'data-table') {
      const [h1, h2, h3] = block.headers;
      ctx.fillStyle = p.subtle;
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.fillText(h1, padX, y);
      ctx.fillText(h2, padX + 260, y);
      ctx.fillText(h3, W - padX - ctx.measureText(h3).width, y);
      y += 40;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(W - padX, y);
      ctx.stroke();
      y += 22;

      for (const row of block.rows) {
        if (y + 68 > bottomLimit) break;
        ctx.fillStyle = row.highlight ? p.accent : p.text;
        ctx.font = `${row.highlight ? 700 : 600} 28px "DM Sans", sans-serif`;
        ctx.fillText(row.col1, padX, y);

        ctx.fillStyle = p.muted;
        ctx.font = '400 26px "DM Sans", sans-serif';
        ctx.fillText(row.col2, padX + 260, y + 2);

        ctx.fillStyle = row.highlight ? p.accent : p.text;
        ctx.font = '600 27px "IBM Plex Mono", monospace';
        ctx.fillText(row.col3, W - padX - ctx.measureText(row.col3).width, y + 1);

        y += 50;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(W - padX, y);
        ctx.stroke();
        y += 22;
      }
    } else if (block.type === 'note') {
      ctx.fillStyle = p.surface;
      const lines = wrapText(ctx, block.text, innerW - 56).slice(0, 4);
      const boxH = 54 + lines.length * 36 + 24;
      if (y + boxH <= bottomLimit) {
        drawRoundedRect(ctx, padX, y, innerW, boxH, 16);
        ctx.fill();
        ctx.fillStyle = accentHex;
        ctx.font = '600 22px "IBM Plex Mono", monospace';
        ctx.fillText(block.label, padX + 28, y + 24);
        ctx.fillStyle = p.muted;
        ctx.font = '400 25px "DM Sans", sans-serif';
        let ny = y + 60;
        for (const l of lines) {
          ctx.fillText(l, padX + 28, ny);
          ny += 36;
        }
        y += boxH + 24;
      }
    }
  }

  // Footer
  const footY = H - 150;
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footY);
  ctx.lineTo(W - padX, footY);
  ctx.stroke();

  // Fastext color bar strip
  const barColors = [p.red, p.green, p.yellow, p.blue];
  const segW = innerW / 4;
  barColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(padX + i * segW, footY + 18, segW - 10, 6);
    const shortcut = page.shortcuts[i];
    if (shortcut) {
      ctx.fillStyle = p.muted;
      ctx.font = '500 22px "DM Sans", sans-serif';
      ctx.fillText(`${shortcut.page} ${shortcut.label}`, padX + i * segW, footY + 34);
    }
  });

  ctx.fillStyle = p.subtle;
  ctx.font = '500 21px "IBM Plex Mono", monospace';
  ctx.fillText(`Fonte: ${page.source}`, padX, H - 56);
  const brandRight = 'Ray D Televideo · 9:16';
  ctx.fillText(brandRight, W - padX - ctx.measureText(brandRight).width, H - 56);

  return canvas;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadPagePng(
  page: TeletextPage,
  subpageIndex: number,
  theme: TeletextTheme
): Promise<{ filename: string; blob: Blob }> {
  const canvas = await renderPageToCanvas(page, subpageIndex, theme);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Generazione PNG non riuscita'))),
      'image/png',
      1
    );
  });
  const sub = page.subpages[subpageIndex]?.number || 1;
  const suffix = page.subpages.length > 1 ? `-p${sub}` : '';
  const filename = `ray-d-televideo-${page.number}${suffix}.png`;
  triggerDownload(blob, filename);
  return { filename, blob };
}

export async function downloadPagePdf(
  page: TeletextPage,
  subpageIndex: number,
  theme: TeletextTheme,
  format: PdfPaperFormat
): Promise<string> {
  const canvas = await renderPageToCanvas(page, subpageIndex, theme);
  const dataUrl = canvas.toDataURL('image/png', 1);
  const sub = page.subpages[subpageIndex]?.number || 1;
  const suffix = page.subpages.length > 1 ? `-p${sub}` : '';
  const filename = `ray-d-televideo-${page.number}${suffix}-${format === 'a4' ? 'A4' : '9x16'}.pdf`;

  if (format === '9:16') {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [108, 192],
    });
    doc.addImage(dataUrl, 'PNG', 0, 0, 108, 192);
    doc.save(filename);
  } else {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    const bgHex = EXPORT_PALETTES[theme].bg;
    doc.setFillColor(bgHex);
    doc.rect(0, 0, 210, 297, 'F');
    const targetH = 277;
    const targetW = targetH * (9 / 16);
    const offsetX = (210 - targetW) / 2;
    doc.addImage(dataUrl, 'PNG', offsetX, 10, targetW, targetH);
    doc.save(filename);
  }

  return filename;
}

export async function sharePagePng(
  page: TeletextPage,
  subpageIndex: number,
  theme: TeletextTheme
): Promise<'shared' | 'downloaded'> {
  const canvas = await renderPageToCanvas(page, subpageIndex, theme);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Generazione immagine fallita'))),
      'image/png',
      1
    );
  });
  const sub = page.subpages[subpageIndex]?.number || 1;
  const suffix = page.subpages.length > 1 ? `-p${sub}` : '';
  const filename = `ray-d-televideo-${page.number}${suffix}.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: `Ray D Televideo — Pag. ${page.number}`,
        text: `${page.title} (${page.category})`,
        files: [file],
      });
      return 'shared';
    } catch {
      triggerDownload(blob, filename);
      return 'downloaded';
    }
  }

  triggerDownload(blob, filename);
  return 'downloaded';
}
