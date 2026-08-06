// registered synchronously (not via register()'s lazy import) so $t resolves on first render
import { addMessages, init, locale, _ } from 'svelte-i18n';
import en from './en.json';

export const LOCALES = [{ value: 'en', labelKey: 'settings.language.en' }];
export const DEFAULT_LOCALE = 'en';

addMessages('en', en);

export function setupI18n(initialLocale = DEFAULT_LOCALE) {
  const known = LOCALES.some((l) => l.value === initialLocale);
  init({ fallbackLocale: DEFAULT_LOCALE, initialLocale: known ? initialLocale : DEFAULT_LOCALE });
}

export { locale, _ as t };
