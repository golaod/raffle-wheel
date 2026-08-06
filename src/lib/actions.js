import { get } from 'svelte/store';
import { LS_KEYS, lsRemove } from './storage.js';
import { DEFAULT_SETTINGS } from './settings.js';
import { generateRandomNames } from './randomNames.js';
import { makeId } from './ids.js';
import {
  optionsFromLabels,
  optionsFromText,
  sortOptions,
  shuffleOptions,
  moveOption,
  normalizeToRegular,
  makeOption,
  clampWeight
} from './options.js';
import {
  tabs,
  activeTabId,
  activeTab,
  selectedWheelId,
  sidebarOpen,
  sidebarPane,
  settings,
  history,
  presets,
  announcement,
  spinResults,
  showResults,
  spinningWheelIds,
  makeWheel,
  makeTab,
  snapshot,
  PERSISTED,
  MAX_WHEELS_PER_TAB
} from './stores.js';

const HISTORY_CAP = 300;
const EXPORT_VERSION = 3;

function updateWheel(wheelId, fn) {
  tabs.update((list) =>
    list.map((t) => {
      if (!t.wheels.some((w) => w.id === wheelId)) return t;
      return { ...t, wheels: t.wheels.map((w) => (w.id === wheelId ? fn(w) : w)) };
    })
  );
}

function updateOptions(wheelId, fn) {
  updateWheel(wheelId, (w) => ({ ...w, options: fn(w.options) }));
}

/** Fresh ids so presets never alias live state. */
function cloneWheel(wheel) {
  return {
    ...makeWheel(),
    ...wheel,
    id: makeId(),
    overrides: { ...makeWheel().overrides, ...(wheel.overrides || {}) },
    options: wheel.options.map((o) => ({ ...o, id: makeId() }))
  };
}

function cloneTab(tab) {
  return { ...makeTab(), ...tab, id: makeId(), wheels: tab.wheels.map(cloneWheel) };
}

export function addTab() {
  const fresh = makeTab();
  tabs.update((list) => [...list, fresh]);
  activeTabId.set(fresh.id);
}

export function selectTab(id) {
  activeTabId.set(id);
}

export function renameTab(id, name) {
  tabs.update((list) => list.map((t) => (t.id === id ? { ...t, name } : t)));
}

export function closeTab(id) {
  const list = get(tabs);

  if (list.length <= 1) {
    // always keep one tab open — reset it in place instead of removing it
    const fresh = makeTab();
    tabs.set([fresh]);
    activeTabId.set(fresh.id);
    return;
  }

  const idx = list.findIndex((t) => t.id === id);
  const next = list.filter((t) => t.id !== id);
  tabs.set(next);

  if (get(activeTabId) === id) {
    activeTabId.set((next[Math.max(0, idx - 1)] || next[0]).id);
  }
}

export function addWheel(tabId) {
  const fresh = makeWheel();
  let added = false;

  tabs.update((list) =>
    list.map((t) => {
      if (t.id !== tabId || t.wheels.length >= MAX_WHEELS_PER_TAB) return t;
      added = true;
      return { ...t, wheels: [...t.wheels, fresh] };
    })
  );

  if (added) selectWheel(fresh.id);
}

export function removeWheel(wheelId) {
  tabs.update((list) =>
    list.map((t) => {
      if (!t.wheels.some((w) => w.id === wheelId)) return t;
      // a tab always keeps at least one wheel — blank the last one instead
      if (t.wheels.length <= 1) return { ...t, wheels: [makeWheel()] };
      return { ...t, wheels: t.wheels.filter((w) => w.id !== wheelId) };
    })
  );
  if (get(selectedWheelId) === wheelId) selectedWheelId.set(null);
}

export function renameWheel(wheelId, name) {
  updateWheel(wheelId, (w) => ({ ...w, name }));
}

export function reorderWheel(tabId, fromIndex, toIndex) {
  tabs.update((list) =>
    list.map((t) => {
      if (t.id !== tabId) return t;
      const max = t.wheels.length - 1;
      if (fromIndex < 0 || fromIndex > max || toIndex < 0 || toIndex > max || fromIndex === toIndex) {
        return t;
      }
      const wheels = [...t.wheels];
      const [moved] = wheels.splice(fromIndex, 1);
      wheels.splice(toIndex, 0, moved);
      return { ...t, wheels };
    })
  );
}

export function moveWheelBy(tabId, wheelId, delta) {
  const tab = get(tabs).find((t) => t.id === tabId);
  if (!tab) return;
  const from = tab.wheels.findIndex((w) => w.id === wheelId);
  if (from === -1) return;
  reorderWheel(tabId, from, from + delta);
}

export function selectWheel(wheelId) {
  selectedWheelId.set(wheelId);
  sidebarPane.set('wheel');
  sidebarOpen.set(true);
}

/** `value === null` drops the override and the wheel inherits the global again. */
export function setWheelOverride(wheelId, key, value) {
  updateWheel(wheelId, (w) => ({ ...w, overrides: { ...w.overrides, [key]: value } }));
}

export function patchWheelOverride(wheelId, key, patch, fallback) {
  updateWheel(wheelId, (w) => ({
    ...w,
    overrides: { ...w.overrides, [key]: { ...(w.overrides[key] ?? fallback), ...patch } }
  }));
}

export function setOptionsFromText(wheelId, text) {
  updateWheel(wheelId, (w) => ({ ...w, options: optionsFromText(text, w.options) }));
}

export function setAdvanced(wheelId, advanced) {
  updateWheel(wheelId, (w) => ({
    ...w,
    advanced,
    options: advanced ? w.options : normalizeToRegular(w.options)
  }));
}

export function updateOption(wheelId, optionId, patch) {
  updateOptions(wheelId, (options) =>
    options.map((o) => (o.id === optionId ? { ...o, ...patch } : o))
  );
}

export function setOptionWeight(wheelId, optionId, weight) {
  updateOption(wheelId, optionId, { weight: clampWeight(weight) });
}

export function toggleOptionHidden(wheelId, optionId) {
  updateOptions(wheelId, (options) =>
    options.map((o) => (o.id === optionId ? { ...o, hidden: !o.hidden } : o))
  );
}

export function moveOptionBy(wheelId, optionId, delta) {
  updateOptions(wheelId, (options) => moveOption(options, optionId, delta));
}

export function addOption(wheelId) {
  updateOptions(wheelId, (options) => [...options, makeOption('')]);
}

export function removeOption(wheelId, optionId) {
  updateOptions(wheelId, (options) => options.filter((o) => o.id !== optionId));
}

export function sortWheelOptions(wheelId, direction) {
  updateOptions(wheelId, (options) => sortOptions(options, direction));
}

export function shuffleWheelOptions(wheelId) {
  updateOptions(wheelId, (options) => shuffleOptions(options));
}

export function clearWheelOptions(wheelId) {
  updateOptions(wheelId, () => []);
}

export function generateWheelOptions(wheelId, count = 1000) {
  updateOptions(wheelId, () => optionsFromLabels(generateRandomNames(count)));
}

export function removeWinnerOption(wheelId, winner) {
  updateOptions(wheelId, (options) => {
    const idx = options.findIndex((o) => !o.hidden && o.label === winner);
    if (idx === -1) return options;
    const target = options[idx];
    // a weighted option loses one slice at a time rather than vanishing outright
    if (target.weight > 1) {
      return options.map((o, i) => (i === idx ? { ...o, weight: o.weight - 1 } : o));
    }
    return options.filter((_, i) => i !== idx);
  });
}

export function markSpinning(wheelId, spinning) {
  spinningWheelIds.update((ids) => {
    const next = new Set(ids);
    if (spinning) next.add(wheelId);
    else next.delete(wheelId);
    return next;
  });
}

export function savePreset(kind, name, source) {
  if (!source) return;
  const preset = {
    id: makeId(),
    kind,
    name: name.trim() || (kind === 'tab' ? 'Tab preset' : 'Wheel preset'),
    savedAt: Date.now(),
    data: kind === 'tab' ? cloneTab(source) : cloneWheel(source)
  };
  presets.update((list) => [preset, ...list]);
}

/** Tabs restore as a brand-new tab; wheels are appended to the active tab. */
export function restorePreset(id) {
  const preset = get(presets).find((p) => p.id === id);
  if (!preset) return null;

  if (preset.kind === 'tab') {
    const fresh = cloneTab(preset.data);
    tabs.update((list) => [...list, fresh]);
    activeTabId.set(fresh.id);
    return { kind: 'tab', name: preset.name };
  }

  const target = get(activeTab);
  if (!target || target.wheels.length >= MAX_WHEELS_PER_TAB) return null;

  const fresh = cloneWheel(preset.data);
  tabs.update((list) =>
    list.map((t) => (t.id === target.id ? { ...t, wheels: [...t.wheels, fresh] } : t))
  );
  selectWheel(fresh.id);
  return { kind: 'wheel', name: preset.name };
}

export function deletePreset(id) {
  presets.update((list) => list.filter((p) => p.id !== id));
}

export function startSpinRound() {
  spinResults.set([]);
  showResults.set(false);
}

export function recordSpinResult(wheelId, wheelName, name) {
  spinResults.update((list) => [...list, { wheelId, wheelName: (wheelName || '').trim(), name }]);
  showResults.set(true);
}

export function closeResults() {
  showResults.set(false);
}

export function addHistoryEntry(wheelName, name) {
  const next = [{ name, wheelName: (wheelName || '').trim(), at: Date.now() }, ...get(history)];
  if (next.length > HISTORY_CAP) next.length = HISTORY_CAP;
  history.set(next);
}

export function clearHistory() {
  history.set([]);
}

export function exportData() {
  const payload = {
    app: 'raffle-wheel',
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    ...snapshot()
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `raffle-wheel-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** @returns {boolean} whether the payload was a usable export. */
export function importData(payload) {
  if (!payload || typeof payload !== 'object') return false;

  // an import may be an older export or hand-edited, so normalize before trusting it
  const restoredTabs = PERSISTED.tabs.normalize(payload.tabs);
  if (!restoredTabs) return false;

  // ids are regenerated so an import can never collide with existing state
  const freshTabs = restoredTabs.map(cloneTab);
  tabs.set(freshTabs);
  activeTabId.set(freshTabs[0].id);
  selectedWheelId.set(null);

  for (const [name, entry] of Object.entries(PERSISTED)) {
    if (name === 'tabs' || name === 'activeTabId') continue;
    entry.store.set(entry.normalize(payload[name]));
  }
  return true;
}

export function resetEverything() {
  Object.values(LS_KEYS).forEach(lsRemove);

  const fresh = makeTab();
  tabs.set([fresh]);
  activeTabId.set(fresh.id);
  selectedWheelId.set(null);
  presets.set([]);
  history.set([]);
  settings.set({ ...DEFAULT_SETTINGS });
}
