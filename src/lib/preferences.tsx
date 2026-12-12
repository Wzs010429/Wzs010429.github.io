'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

type Locale = 'en' | 'zh';
type Theme = 'dark' | 'light' | 'system';
type Settings = { locale: Locale; theme: Theme };
type Preferences = Settings & { update: (change: Partial<Settings>) => void };

const defaults: Settings = { locale: 'en', theme: 'dark' };
const Context = createContext<Preferences | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>();

  useEffect(() => {
    // The pre-paint script in layout.tsx has already read the saved preferences.
    const root = document.documentElement;
    setSettings({
      locale: root.lang === 'zh' ? 'zh' : 'en',
      theme: (root.dataset.preference as Theme) || 'dark',
    });
  }, []);

  useEffect(() => {
    if (!settings) return;
    const { theme, locale } = settings;
    const root = document.documentElement;
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'system' ? system.matches : theme === 'dark';
      root.classList.toggle('dark', dark);
      root.classList.toggle('light', !dark);
      root.dataset.theme = dark ? 'dark' : 'light';
    };
    root.lang = root.dataset.locale = locale;
    root.dataset.preference = theme;
    apply();
    if (theme !== 'system') return;
    system.addEventListener('change', apply);
    return () => system.removeEventListener('change', apply);
  }, [settings]);

  function update(change: Partial<Settings>) {
    const apply = () => setSettings(current => ({ ...(current ?? defaults), ...change }));
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(() => flushSync(apply));
    } else {
      apply();
    }
    try {
      if (change.locale) localStorage.setItem('locale-storage', change.locale);
      if (change.theme) localStorage.setItem('theme-storage', JSON.stringify({ state: { theme: change.theme }, version: 0 }));
    } catch { /* Preferences still work for this visit. */ }
  }

  return <Context.Provider value={{ ...(settings ?? defaults), update }}>{children}</Context.Provider>;
}

export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error('Missing PreferencesProvider');
  return value;
}

export function Localized({ en, zh }: Record<Locale, ReactNode>) {
  return usePreferences().locale === 'zh' ? zh : en;
}
