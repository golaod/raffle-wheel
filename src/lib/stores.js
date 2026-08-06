import { writable, derived, get } from 'svelte/store';
import { LS_KEYS, lsGet, lsSet, storageAvailable } from './storage.js';
import { mergeSettings } from './settings.js';
import { optionsFromLabels } from './options.js';
import { normalizeTabs, normalizePresets, normalizeHistory } from './migrate.js';
import { generateRandomNames } from './randomNames.js';
import { makeId } from './ids.js';

export const storageOK = storageAvailable();

/** Grid is capped at 3 columns, so 9 wheels per tab keeps them legible. */
export const MAX_WHEELS_PER_TAB = 9;

export { makeId };

export function makeWheel(overrides = {}) {
  return {
    id: makeId(),
    name: '',
    options: [],
    advanced: false,
    // every key null = inherit the global setting
    overrides: {
      arrow: null,
      showLabels: null,
      removeWinner: null,
      spin: null,
      spinSound: null,
      winSound: null,
      background: null
    },
    ...overrides
  };
}

export function makeTab(overrides = {}) {
  return { id: makeId(), name: '', wheels: [makeWheel()], ...overrides };
}

function makeSeededTab() {
  return makeTab({ wheels: [makeWheel({ options: optionsFromLabels(generateRandomNames(24)) })] });
}

// stored data may come from an older schema — normalize before anything reads it
const initialTabs = normalizeTabs(lsGet(LS_KEYS.tabs, null)) || [makeSeededTab()];
export const tabs = writable(initialTabs);

const savedActiveTabId = lsGet(LS_KEYS.activeTabId, null);
const activeTabIdIsValid = initialTabs.some((t) => t.id === savedActiveTabId);
export const activeTabId = writable(activeTabIdIsValid ? savedActiveTabId : initialTabs[0].id);

// theme used to be its own key; it is part of settings now
const storedSettings = lsGet(LS_KEYS.settings, {}) || {};
const legacyTheme = lsGet(LS_KEYS.theme, null);
if (storedSettings.theme === undefined && (legacyTheme === 'light' || legacyTheme === 'dark')) {
  storedSettings.theme = legacyTheme;
}

export const settings = writable(mergeSettings(storedSettings));
export const presets = writable(normalizePresets(lsGet(LS_KEYS.presets, [])));
export const history = writable(normalizeHistory(lsGet(LS_KEYS.history, [])));

// A new persisted store must be added here — persistence, export and import all read this table.
export const PERSISTED = {
  tabs: { store: tabs, key: LS_KEYS.tabs, debounce: 400, normalize: (v) => normalizeTabs(v) },
  activeTabId: { store: activeTabId, key: LS_KEYS.activeTabId, debounce: 0, normalize: (v) => v },
  // a colour-picker drag fires continuously, and settings can carry a ~600kB image — undebounced was sluggish
  settings: { store: settings, key: LS_KEYS.settings, debounce: 250, normalize: mergeSettings },
  presets: { store: presets, key: LS_KEYS.presets, debounce: 400, normalize: normalizePresets },
  history: { store: history, key: LS_KEYS.history, debounce: 400, normalize: normalizeHistory }
};

export function snapshot() {
  return Object.fromEntries(Object.entries(PERSISTED).map(([name, e]) => [name, get(e.store)]));
}

const media =
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: light)')
    : null;

const systemTheme = writable(media && media.matches ? 'light' : 'dark');
media?.addEventListener('change', (e) => systemTheme.set(e.matches ? 'light' : 'dark'));

/** 'light' | 'dark' — what the UI renders, with 'system' resolved. */
export const resolvedTheme = derived([settings, systemTheme], ([$settings, $system]) =>
  $settings.theme === 'system' ? $system : $settings.theme
);

resolvedTheme.subscribe((value) =>
  document.documentElement.classList.toggle('light', value === 'light')
);

export const activeTab = derived(
  [tabs, activeTabId],
  ([$tabs, $id]) => $tabs.find((t) => t.id === $id) || $tabs[0]
);

export const activeWheels = derived(activeTab, ($tab) => ($tab ? $tab.wheels : []));

export const selectedWheelId = writable(null);

export const sidebarOpen = writable(false);
export const sidebarPane = writable('wheel');

export const selectedWheel = derived(
  [activeWheels, selectedWheelId],
  ([$wheels, $id]) => $wheels.find((w) => w.id === $id) || null
);

// a wheel selected in one tab must not stay selected after switching tabs
activeTabId.subscribe(() => selectedWheelId.set(null));

export const spinningWheelIds = writable(new Set());
export const anySpinning = derived(spinningWheelIds, ($ids) => $ids.size > 0);

export const announcement = writable('');

export const spinResults = writable([]);
export const showResults = writable(false);

for (const { store, key, debounce } of Object.values(PERSISTED)) {
  if (!debounce) {
    store.subscribe((value) => lsSet(key, value));
    continue;
  }
  let timer;
  store.subscribe((value) => {
    clearTimeout(timer);
    timer = setTimeout(() => lsSet(key, value), debounce);
  });
}
