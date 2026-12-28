import type { EndingShareData } from './share';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;

const PAPER = '#f2e7d0';
const PAPER_LIGHT = '#fbf5e8';
const INK = '#241d15';
const INK_SOFT = '#5e5344';
const RUST = '#8a3b1f';
const GOLD = '#9b6a2f';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function fitLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
      continue;
    }
    lines.push(current);
    current = word;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines && words.length > 0) {
    const consumed = lines.join(' ').split(/\s+/).length;
    if (consumed < words.length) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

function drawCenteredLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  font: string,
  color: string,
  maxWidth: number,
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const lines = fitLines(ctx, text, maxWidth, 1);
  ctx.fillText(lines[0] ?? '', SHARE_CARD_WIDTH / 2, y);
  return lines;
}

function statBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
  value: string,
) {
  ctx.fillStyle = 'rgba(255, 252, 246, 0.6)';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = 'rgba(90, 65, 30, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK_SOFT;
  ctx.font = `600 20px ${SANS}`;
  ctx.fillText(label, x + 20, y + 32);
  ctx.fillStyle = INK;
  ctx.font = `700 40px ${SERIF}`;
  ctx.fillText(value, x + 20, y + 72);
}

export function drawEndingShareCard(ctx: CanvasRenderingContext2D, data: EndingShareData): void {
  const width = SHARE_CARD_WIDTH;
  const height = SHARE_CARD_HEIGHT;
  const center = width / 2;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(138, 59, 31, 0.13)';
  ctx.lineWidth = 1;
  for (let y = 0; y < height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
    ctx.stroke();
  }

  ctx.strokeStyle = RUST;
  ctx.lineWidth = 4;
  ctx.strokeRect(38, 38, width - 76, height - 76);
  ctx.strokeStyle = 'rgba(138, 59, 31, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, width - 104, height - 104);

  drawCenteredLine(
    ctx,
    'Serat Sandi Kas Nagari',
    132,
    `700 40px ${SERIF}`,
    RUST,
    width - 200,
  );
  drawCenteredLine(
    ctx,
    'ARSIP AKHIR · NGAYOGAKARTA 1912',
    174,
    `700 20px ${SANS}`,
    INK_SOFT,
    width - 200,
  );

  ctx.beginPath();
  ctx.arc(center, 296, 84, 0, Math.PI * 2);
  ctx.fillStyle = RUST;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(center, 296, 70, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(244, 236, 221, 0.75)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PAPER_LIGHT;
  ctx.font = `700 66px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(data.roman, center, 300);
  ctx.textBaseline = 'alphabetic';

  drawCenteredLine(ctx, `AKHIR ${data.roman}`, 432, `700 22px ${SANS}`, GOLD, width - 220);
  ctx.font = `700 64px ${SERIF}`;
  const titleLines = fitLines(ctx, data.title, width - 220, 2);
  const titleTop = titleLines.length === 1 ? 516 : 486;
  titleLines.forEach((line, index) => {
    drawCenteredLine(ctx, line, titleTop + index * 74, `700 64px ${SERIF}`, INK, width - 220);
  });

  ctx.font = `italic 30px ${SERIF}`;
  const summaryTop = titleTop + titleLines.length * 74 + 38;
  const summaryLines = fitLines(ctx, data.summary, width - 240, 3);
  summaryLines.forEach((line, index) => {
    drawCenteredLine(
      ctx,
      line,
      summaryTop + index * 42,
      `italic 30px ${SERIF}`,
      INK_SOFT,
      width - 240,
    );
  });

  const dividerY = 810;
  ctx.strokeStyle = 'rgba(90, 65, 30, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, dividerY);
  ctx.lineTo(width - 120, dividerY);
  ctx.stroke();

  const boxW = 410;
  const boxH = 92;
  const gap = 20;
  const left = center - boxW - gap / 2;
  const right = center + gap / 2;
  statBox(ctx, left, 838, boxW, boxH, 'Kepercayaan Sinuhun', String(data.trust));
  statBox(ctx, right, 838, boxW, boxH, 'Ikatan dengan Ayu', String(data.bond));
  statBox(
    ctx,
    left,
    946,
    boxW,
    boxH,
    'Bukti di berkas',
    `${data.evidenceCount}/${data.evidenceTotal}`,
  );
  statBox(
    ctx,
    right,
    946,
    boxW,
    boxH,
    'Medali Carik',
    `${data.medalCount}/${data.medalTotal}`,
  );

  drawCenteredLine(
    ctx,
    `Watak Wira: ${data.watakLabel} · Akhir terbuka: ${data.unlockedCount}/${data.endingTotal}`,
    1092,
    `600 24px ${SANS}`,
    RUST,
    width - 200,
  );

  if (data.decisions.length > 0) {
    drawCenteredLine(
      ctx,
      'KEPUTUSAN PENTING',
      1140,
      `700 20px ${SANS}`,
      GOLD,
      width - 200,
    );
    ctx.font = `22px ${SERIF}`;
    const decisionLines: string[] = [];
    for (const decision of data.decisions) {
      for (const line of fitLines(ctx, decision, width - 260, 1)) {
        decisionLines.push(line);
        break;
      }
      if (decisionLines.length === 2) break;
    }
    decisionLines.forEach((line, index) => {
      drawCenteredLine(
        ctx,
        `· ${line} ·`,
        1180 + index * 36,
        `22px ${SERIF}`,
        INK_SOFT,
        width - 220,
      );
    });
  }

  drawCenteredLine(
    ctx,
    'Serat Sandi Kas Nagari — fiksi sejarah interaktif',
    1282,
    `600 18px ${SANS}`,
    INK_SOFT,
    width - 200,
  );
}
