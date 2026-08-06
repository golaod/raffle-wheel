// Legacy shapes handled:
//   v1  rw_wheels  [{ id, name, raw }]                              (tab === wheel)
//   v2  rw_tabs    [{ id, name, wheels: [{ id, name, raw }] }]
//   v3  rw_tabs    [{ ..., wheels: [{ options, arrow, background }] }]
//   v4  rw_tabs    [{ ..., wheels: [{ options, overrides }] }]       (current)

import { makeId } from './ids.js';
import { optionsFromText, clampWeight, randomColor } from './options.js';
import { normalizeOverrides, ARROW_POSITIONS } from './settings.js';

const HEX = /^#[0-9a-f]{6}$/i;
const str = (v, fallback = '') => (typeof v === 'string' ? v : fallback);

function normalizeOption(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: str(raw.id) || makeId(),
    label: str(raw.label),
    weight: clampWeight(raw.weight ?? 1),
    color: HEX.test(str(raw.color)) ? raw.color : randomColor(),
    hidden: raw.hidden === true
  };
}

export function normalizeWheel(raw) {
  const w = raw && typeof raw === 'object' ? raw : {};

  // v3 kept arrow/background as loose fields; they are overrides now
  const overrides = normalizeOverrides(
    w.overrides ?? {
      arrow: ARROW_POSITIONS.includes(w.arrow) ? w.arrow : null,
      background: w.background ?? null
    }
  );

  return {
    id: str(w.id) || makeId(),
    name: str(w.name),
    // pre-v3 wheels stored their entries as a single `raw` text blob
    options: Array.isArray(w.options)
      ? w.options.map(normalizeOption).filter(Boolean)
      : optionsFromText(str(w.raw)),
    advanced: w.advanced === true,
    overrides
  };
}

export function normalizeTab(raw) {
  const t = raw && typeof raw === 'object' ? raw : {};
  // a v1 entry is itself a wheel, so treat it as a one-wheel tab
  const source = Array.isArray(t.wheels) ? t.wheels : [t];
  const wheels = source.map(normalizeWheel);
  return {
    id: str(t.id) || makeId(),
    name: str(t.name),
    wheels: wheels.length ? wheels : [normalizeWheel({})]
  };
}

/** @returns {Array|null} normalized tabs, or null if there was nothing usable. */
export function normalizeTabs(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  return raw.map(normalizeTab);
}

export function normalizePreset(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const kind = raw.kind === 'tab' ? 'tab' : 'wheel';
  if (!raw.data || typeof raw.data !== 'object') return null;
  return {
    id: str(raw.id) || makeId(),
    kind,
    name: str(raw.name) || (kind === 'tab' ? 'Tab preset' : 'Wheel preset'),
    savedAt: Number.isFinite(raw.savedAt) ? raw.savedAt : 0,
    data: kind === 'tab' ? normalizeTab(raw.data) : normalizeWheel(raw.data)
  };
}

export function normalizePresets(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizePreset).filter(Boolean);
}

export function normalizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((h) => h && typeof h === 'object' && typeof h.name === 'string')
    .map((h) => ({
      name: h.name,
      wheelName: str(h.wheelName),
      at: Number.isFinite(h.at) ? h.at : 0
    }));
}
