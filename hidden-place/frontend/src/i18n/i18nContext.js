// i18nContext.js — Safe React translation context
// Works with .js and .jsx files, never causes blank page

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import en from './en';
import { ensureTranslations, SUPPORTED_LANGUAGES } from './translationEngine';

const I18nContext = createContext(null);
const LANG_KEY = 'hp_lang';

// ── Safe localStorage read ─────────────────────────────────────
function getSavedLang() {
  try { return localStorage.getItem(LANG_KEY) || 'en'; }
  catch { return 'en'; }
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(getSavedLang);
  const [strings, setStrings] = useState(en);   // always start with English = no blank page
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // English — just use en.js directly, no API call
    if (lang === 'en') {
      setStrings(en);
      setLoading(false);
      return;
    }

    const apiKey = process.env.REACT_APP_GEMINI_API_KEY || '';

    setLoading(true);
    ensureTranslations(en, lang, apiKey)
      .then(result => {
        setStrings(result);
      })
      .catch(err => {
        console.warn('[i18n] Translation failed, showing English:', err.message);
        setStrings(en); // never crash — always show English as fallback
      })
      .finally(() => {
        setLoading(false);
      });
  }, [lang]);

  const setLang = useCallback((newLang) => {
    try { localStorage.setItem(LANG_KEY, newLang); } catch {}
    setLangState(newLang);
  }, []);

  // t('hero.title') or t('cart.msg', { amount: 50 })
  const t = useCallback((key, vars = {}) => {
    if (!key) return '';

    // Navigate nested object using dot notation
    const value = key.split('.').reduce((obj, k) => {
      return (obj && typeof obj === 'object') ? obj[k] : undefined;
    }, strings);

    // Key missing — return the key itself so page never breaks
    if (value === undefined || value === null) return key;

    // No interpolation needed
    if (typeof value !== 'string') return String(value);

    // Replace {{variable}} with actual values
    if (Object.keys(vars).length === 0) return value;
    return value.replace(/\{\{(\w+)\}\}/g, (_, k) =>
      vars[k] !== undefined ? String(vars[k]) : `{{${k}}}`
    );
  }, [strings]);

  return (
    <I18nContext.Provider value={{ t, lang, setLang, loading, strings, supportedLanguages: SUPPORTED_LANGUAGES }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(I18nContext);

  // If used outside provider — return safe defaults so page never crashes
  if (!ctx) {
    console.error('[i18n] useTranslation() used outside <I18nProvider>. Wrap your App.js with <I18nProvider>.');
    const fallbackT = (key) => key; // just return the key
    return {
      t: fallbackT,
      lang: 'en',
      setLang: () => {},
      loading: false,
      strings: en,
      supportedLanguages: SUPPORTED_LANGUAGES,
    };
  }

  return ctx;
}

export default I18nProvider;