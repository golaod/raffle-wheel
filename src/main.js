import './app.css';
import { get } from 'svelte/store';
import { setupI18n, locale } from './lib/i18n/index.js';
import { settings } from './lib/stores.js';
import App from './App.svelte';

// must run before `new App(...)` so no component ever shows a raw key
setupI18n(get(settings).language);

const app = new App({
  target: document.getElementById('app')
});

settings.subscribe((s) => {
  if (s.language !== get(locale)) locale.set(s.language);
});

export default app;
