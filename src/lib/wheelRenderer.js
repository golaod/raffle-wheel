// Canvas is drawn ONCE per slices/settings change; the spin itself is a pure
// CSS transform applied elsewhere, so nothing here runs per-frame.
export const LOGICAL_SIZE = 640;

// Past this many slices, dividing lines merge into a solid ring — a 2,000-option
// wheel read as a flat disc. `separatorPlan` thins them instead of drawing all of them.
export const MAX_SEPARATORS = 500;

export const MIN_LABEL_SPACING_RATIO = 0.85;

/** @returns {{step:number, drawn:number, spacing:number, density:number, inner:number}} */
export function separatorPlan(n, r) {
  // every `step`-th boundary, so the lines drawn are still real boundaries
  const step = Math.max(1, Math.ceil(n / MAX_SEPARATORS));
  const drawn = Math.ceil(n / step);
  const spacing = (2 * Math.PI * r) / drawn;

  // fade as they crowd together, so they never read as a solid wash
  const density = Math.max(0.35, Math.min(1, spacing / 7));

  // radial lines converge at the centre — start them past the ~1.5px-apart point
  const inner = Math.min(r * 0.5, (1.5 * drawn) / (2 * Math.PI));

  return { step, drawn, spacing, density, inner };
}

export const ARROW_ANGLE = { top: 0, right: 90, bottom: 180, left: 270 };

// Separators are dark rather than white over a colour/image disc — white lines
// were what washed a dense wheel out.
export const DARK_PALETTE = {
  emptyStroke: 'rgba(245,241,232,0.18)',
  emptyText: 'rgba(245,241,232,0.45)',
  sepRgb: '18,21,28',
  sepAlpha: 0.55,
  overlaySepRgb: '20,20,24',
  overlaySepAlpha: 0.55,
  rimStroke: 'rgba(227,179,65,0.9)',
  labelFill: '#12151c',
  overlayLabelFill: '#ffffff',
  overlayLabelShadow: 'rgba(0,0,0,0.85)'
};
export const LIGHT_PALETTE = {
  emptyStroke: 'rgba(33,29,22,0.2)',
  emptyText: 'rgba(33,29,22,0.5)',
  sepRgb: '255,255,255',
  sepAlpha: 0.65,
  overlaySepRgb: '20,20,24',
  overlaySepAlpha: 0.55,
  rimStroke: 'rgba(169,114,15,0.9)',
  labelFill: '#12151c',
  overlayLabelFill: '#ffffff',
  overlayLabelShadow: 'rgba(0,0,0,0.85)'
};

export function fontSizeFor(n) {
  if (n <= 12) return 20;
  if (n <= 24) return 16;
  if (n <= 50) return 13;
  if (n <= 90) return 11;
  if (n <= 150) return 9;
  return 8;
}

export function truncateLabel(label, n) {
  const maxChars = n <= 20 ? 22 : n <= 50 ? 16 : n <= 90 ? 12 : n <= 150 ? 8 : 6;
  if (label.length <= maxChars) return label;
  return label.slice(0, maxChars - 1) + '…';
}

function drawDiscImage(ctx, img, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const size = r * 2;
  const scale = Math.max(size / img.width, size / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<{label: string, color: string}>} slices
 * @param {{
 *   showLabels: boolean,
 *   palette?: typeof DARK_PALETTE,
 *   background?: {kind: string, color: string, image: string|null},
 *   image?: HTMLImageElement|null,
 *   emptyText?: string
 * }} options
 */
export function drawWheel(
  ctx,
  slices,
  { showLabels, palette = DARK_PALETTE, background = { kind: 'none' }, image = null, emptyText = '' }
) {
  const n = slices.length;
  const size = LOGICAL_SIZE;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 6;

  ctx.clearRect(0, 0, size, size);

  // an image/colour disc replaces the coloured slices — only dividers draw on top
  const hasImage = background.kind === 'image' && image;
  const flatDisc = background.kind === 'color' || hasImage;

  if (flatDisc) {
    if (hasImage) {
      drawDiscImage(ctx, image, cx, cy, r);
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = background.color;
      ctx.fill();
      ctx.restore();
    }
  }

  if (n === 0) {
    if (!flatDisc) {
      ctx.save();
      ctx.strokeStyle = palette.emptyStroke;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (emptyText) {
        ctx.fillStyle = palette.emptyText;
        ctx.font = '600 16px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emptyText, cx, cy);
      }
      ctx.restore();
    }
    strokeRim(ctx, cx, cy, r, palette);
    return;
  }

  const anglePer = (Math.PI * 2) / n;
  const fontSize = fontSizeFor(n);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-Math.PI / 2);

  if (!flatDisc) {
    for (let i = 0; i < n; i++) {
      const start = i * anglePer;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, start, start + anglePer);
      ctx.closePath();
      ctx.fillStyle = slices[i].color;
      ctx.fill();
    }
  }

  const plan = separatorPlan(n, r);
  const rgb = flatDisc ? palette.overlaySepRgb : palette.sepRgb;
  const baseAlpha = flatDisc ? palette.overlaySepAlpha : palette.sepAlpha;

  ctx.strokeStyle = `rgba(${rgb},${(baseAlpha * plan.density).toFixed(3)})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < n; i += plan.step) {
    const a = i * anglePer;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.moveTo(plan.inner * cos, plan.inner * sin);
    ctx.lineTo(r * cos, r * sin);
  }
  ctx.stroke();

  const labelSpacing = (2 * Math.PI * r * 0.92) / n;
  if (showLabels && labelSpacing >= fontSize * MIN_LABEL_SPACING_RATIO) {
    ctx.font = `600 ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    if (flatDisc) {
      // over arbitrary artwork, dark-on-colour can vanish — outline instead
      ctx.fillStyle = palette.overlayLabelFill;
      ctx.strokeStyle = palette.overlayLabelShadow;
      ctx.lineWidth = Math.max(2, fontSize / 5);
      ctx.lineJoin = 'round';
    } else {
      ctx.fillStyle = palette.labelFill;
    }

    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.rotate(i * anglePer + anglePer / 2);
      const text = truncateLabel(slices[i].label, n);
      if (flatDisc) ctx.strokeText(text, r * 0.92, 0);
      ctx.fillText(text, r * 0.92, 0);
      ctx.restore();
    }
  }

  ctx.restore();
  strokeRim(ctx, cx, cy, r, palette);
}

function strokeRim(ctx, cx, cy, r, palette) {
  ctx.save();
  ctx.strokeStyle = palette.rimStroke;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function winningIndex(rotationDeg, segCount, arrow = 'top') {
  if (segCount <= 0) return -1;
  const segDeg = 360 / segCount;
  const pointer = ARROW_ANGLE[arrow] ?? 0;
  const angle = (((pointer - rotationDeg) % 360) + 360) % 360;
  return Math.min(segCount - 1, Math.floor(angle / segDeg));
}
