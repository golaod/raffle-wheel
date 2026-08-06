export const ARROW_POSITIONS = ['top', 'right', 'bottom', 'left'];
export const THEMES = ['system', 'light', 'dark'];
export const SPIN_SOUNDS = ['none', 'tick', 'click', 'beep', 'custom'];
export const WIN_SOUNDS = ['none', 'chime', 'fanfare', 'ding', 'custom'];

export const BACKGROUND_KINDS = ['none', 'color', 'image'];

export const DEFAULT_BACKGROUND = { kind: 'none', color: '#2d3548', image: null };

export const SIDEBAR_MIN_WIDTH = 300;
export const SIDEBAR_MAX_WIDTH = 900;

export const DEFAULT_SETTINGS = {
  language: 'en',
  theme: 'system',
  sidebarWidth: 400,
  confetti: true,
  showLabels: true,
  removeWinner: false,
  arrow: 'top',
  spin: { duration: 5, turns: 8 },
  spinSound: { sound: 'tick', volume: 0.5, custom: null },
  winSound: { sound: 'chime', volume: 0.6, custom: null },
  background: DEFAULT_BACKGROUND
};

// confetti is deliberately absent — it's a page-wide effect, not per-wheel
export const OVERRIDABLE = [
  { key: 'arrow', group: 'arrow' },
  { key: 'showLabels', group: 'toggle' },
  { key: 'removeWinner', group: 'toggle' },
  { key: 'spin', group: 'spin' },
  { key: 'spinSound', group: 'sound' },
  { key: 'winSound', group: 'sound' },
  { key: 'background', group: 'background' }
];

export const OVERRIDABLE_KEYS = OVERRIDABLE.map((o) => o.key);

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n, lo, hi, fallback) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
};
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const bool = (v, fallback) => (typeof v === 'boolean' ? v : fallback);

export function normalizeBackground(raw, fallback = DEFAULT_BACKGROUND) {
  if (!raw || typeof raw !== 'object') return { ...fallback };

  // pre-image backgrounds stored { preset, color }, where every preset except "custom" never actually rendered
  const kind = BACKGROUND_KINDS.includes(raw.kind)
    ? raw.kind
    : raw.preset === 'custom'
      ? 'color'
      : 'none';

  const image = typeof raw.image === 'string' && raw.image.startsWith('data:image/') ? raw.image : null;

  return {
    kind: kind === 'image' && !image ? 'none' : kind,
    color: HEX.test(raw.color) ? raw.color : fallback.color,
    image
  };
}

export function normalizeSpin(raw, fallback = DEFAULT_SETTINGS.spin) {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    duration: clamp(s.duration, 1, 20, fallback.duration),
    turns: clamp(s.turns, 1, 30, fallback.turns)
  };
}

export function normalizeSound(raw, catalogue, fallback) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const custom = typeof s.custom === 'string' && s.custom.startsWith('data:audio/') ? s.custom : null;
  const sound = oneOf(s.sound, catalogue, fallback.sound);

  return {
    // "custom" with nothing uploaded isn't a playable state — fall back to none
    sound: sound === 'custom' && !custom ? 'none' : sound,
    volume: clamp(s.volume, 0, 1, fallback.volume),
    custom
  };
}

export function mergeSettings(stored) {
  const s = stored && typeof stored === 'object' ? stored : {};
  const d = DEFAULT_SETTINGS;

  return {
    language: typeof s.language === 'string' ? s.language : d.language,
    theme: oneOf(s.theme, THEMES, d.theme),
    sidebarWidth: clamp(s.sidebarWidth, SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH, d.sidebarWidth),
    confetti: bool(s.confetti, d.confetti),
    showLabels: bool(s.showLabels, d.showLabels),
    removeWinner: bool(s.removeWinner, d.removeWinner),
    arrow: oneOf(s.arrow, ARROW_POSITIONS, d.arrow),
    spin: normalizeSpin(s.spin),
    spinSound: normalizeSound(s.spinSound, SPIN_SOUNDS, d.spinSound),
    winSound: normalizeSound(s.winSound, WIN_SOUNDS, d.winSound),
    background: normalizeBackground(s.background)
  };
}

export function normalizeOverrides(raw) {
  const o = raw && typeof raw === 'object' ? raw : {};
  const out = {};

  out.arrow = ARROW_POSITIONS.includes(o.arrow) ? o.arrow : null;
  out.showLabels = typeof o.showLabels === 'boolean' ? o.showLabels : null;
  out.removeWinner = typeof o.removeWinner === 'boolean' ? o.removeWinner : null;
  out.spin = o.spin ? normalizeSpin(o.spin) : null;
  out.spinSound = o.spinSound ? normalizeSound(o.spinSound, SPIN_SOUNDS, DEFAULT_SETTINGS.spinSound) : null;
  out.winSound = o.winSound ? normalizeSound(o.winSound, WIN_SOUNDS, DEFAULT_SETTINGS.winSound) : null;
  out.background = o.background ? normalizeBackground(o.background) : null;

  return out;
}

export function resolveWheel(wheel, settings) {
  const o = (wheel && wheel.overrides) || {};
  const resolved = {};
  for (const key of OVERRIDABLE_KEYS) resolved[key] = o[key] ?? settings[key];
  return resolved;
}
