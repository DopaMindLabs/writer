import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import {
  defaultNS,
  resources,
  supportedLngs,
  translationNamespaces,
} from './resources';

const STORAGE_KEY = 'lipsum:language';
const FALLBACK = 'en';

const isSupported = (value: string): boolean =>
  (supportedLngs as readonly string[]).includes(value);

const readStoredLanguage = (): string => {
  if (typeof window === 'undefined') return FALLBACK;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && isSupported(stored)) return stored;
  } catch {
    // localStorage unavailable; fall through.
  }
  return FALLBACK;
};

const syncDocumentLang = (lng: string): void => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
};

const persistLanguage = (lng: string): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // Storage may be full or disabled in the current context.
  }
};

if (!i18n.isInitialized) {
  const initial = readStoredLanguage();
  void i18n.use(initReactI18next).init({
    resources,
    lng: initial,
    fallbackLng: FALLBACK,
    returnEmptyString: true,
    supportedLngs,
    defaultNS,
    ns: [...translationNamespaces],
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  syncDocumentLang(initial);
  i18n.on('languageChanged', (lng: string) => {
    syncDocumentLang(lng);
    persistLanguage(lng);
  });
}

export default i18n;
