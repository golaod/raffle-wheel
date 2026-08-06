// Both regular (textarea) and advanced mode read/write the same
// { id, label, weight, color, hidden } array, so sort/shuffle/spin never
// need to care which mode is active.

import { makeId } from './ids.js';

export const WEIGHT_CAP = 5000;
export const MAX_WEIGHT = 9999;

const HUES = [42, 355, 205, 152, 285, 27, 189, 330, 231, 68, 340, 165];

export function paletteColor(index, offset = 0) {
  const i = index + offset;
  const hue = HUES[i % HUES.length];
  const light = 46 + (Math.floor(i / HUES.length) % 4) * 6;
  return hslToHex(hue, 62, light);
}

export function randomColor() {
  return hslToHex(Math.floor(Math.random() * 360), 62, 46 + Math.floor(Math.random() * 4) * 6);
}

function hslToHex(h, s, l) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const v = l / 100 - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * v)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function makeOption(label, overrides = {}) {
  return { id: makeId(), label, weight: 1, color: randomColor(), hidden: false, ...overrides };
}

export function optionsFromLabels(labels) {
  return labels.map((label, i) => makeOption(label, { color: paletteColor(i) }));
}

export function optionsToText(options) {
  return options
    .map((o) => `${o.hidden ? '# ' : ''}${o.label}${o.weight > 1 ? ` ×${o.weight}` : ''}`)
    .join('\n');
}

// colours carry over by position, so retyping a name doesn't reshuffle the whole wheel
export function optionsFromText(text, previous = []) {
  const lines = (text || '').split('\n');
  const out = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const hidden = trimmed.startsWith('#');
    const body = (hidden ? trimmed.slice(1) : trimmed).trim();
    if (!body) continue;

    const m = body.match(/^(.*?)\s*[x×]\s*(\d{1,4})$/i);
    const label = m && m[1].trim() ? m[1].trim() : body;
    const weight = m && m[1].trim() ? clampWeight(parseInt(m[2], 10)) : 1;

    // spreading `id: undefined` would clobber the generated one, so only merge when there's a predecessor
    const carried = previous[out.length];
    out.push(
      makeOption(label, {
        weight,
        hidden,
        ...(carried
          ? { id: carried.id, color: carried.color }
          : { color: paletteColor(out.length) })
      })
    );
  }

  return out;
}

export function clampWeight(n) {
  const parsed = Number(n);
  if (!Number.isFinite(parsed)) return 1;
  return Math.max(1, Math.min(MAX_WEIGHT, Math.round(parsed)));
}

export function sortOptions(options, direction = 'asc') {
  const sign = direction === 'desc' ? -1 : 1;
  return [...options].sort(
    (a, b) => sign * a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' })
  );
}

export function shuffleOptions(options) {
  const out = [...options];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function moveOption(options, id, delta) {
  const idx = options.findIndex((o) => o.id === id);
  const target = idx + delta;
  if (idx === -1 || target < 0 || target >= options.length) return options;
  const out = [...options];
  [out[idx], out[target]] = [out[target], out[idx]];
  return out;
}

/** Leaving advanced mode evens the weights, re-colours and unhides everything. */
export function normalizeToRegular(options) {
  const offset = Math.floor(Math.random() * HUES.length);
  return options.map((o, i) => ({
    ...o,
    weight: 1,
    hidden: false,
    color: paletteColor(i, offset)
  }));
}

// past WEIGHT_CAP total, expansion is dropped (one slice each) so a stray "×9999" can't lock the page
/** @returns {{ slices: Array<{label: string, color: string}>, weightsIgnored: boolean }} */
export function expandOptions(options) {
  const visible = options.filter((o) => !o.hidden && o.label.trim());
  const total = visible.reduce((sum, o) => sum + clampWeight(o.weight), 0);
  const expand = total <= WEIGHT_CAP;

  const slices = [];
  let weightsIgnored = false;

  for (const o of visible) {
    const weight = clampWeight(o.weight);
    if (expand) {
      for (let i = 0; i < weight; i++) slices.push({ label: o.label, color: o.color });
    } else {
      slices.push({ label: o.label, color: o.color });
      if (weight > 1) weightsIgnored = true;
    }
  }

  return { slices, weightsIgnored };
}
