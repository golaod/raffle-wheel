// private browsing / storage-blocked sessions throw on write, so every call is wrapped
export const LS_KEYS = {
  settings: 'rw_settings',
  tabs: 'rw_tabs',
  activeTabId: 'rw_activeTabId',
  presets: 'rw_presets',
  history: 'rw_history',
  theme: 'rw_theme'
};

export function storageAvailable() {
  try {
    localStorage.setItem('rw_probe', '1');
    localStorage.removeItem('rw_probe');
    return true;
  } catch (e) {
    return false;
  }
}

export function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

export function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // quota exceeded or storage blocked — silently no-op
  }
}

export function lsRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {}
}
