'use client';

import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

type Locale = 'en' | 'zh';
type Theme = 'dark' | 'light';
type Settings = { locale: Locale; theme: Theme };
type Preferences = Settings & { update: (change: Partial<Settings>, origin?: HTMLElement) => void };

const defaults: Settings = { locale: 'en', theme: 'dark' };
const Context = createContext<Preferences | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>();

  useEffect(() => {
    // The pre-paint script in layout.tsx has already read the saved preferences.
    const root = document.documentElement;
    setSettings({
      locale: root.lang === 'zh' ? 'zh' : 'en',
      theme: root.dataset.theme === 'light' ? 'light' : 'dark',
    });

    // Honor an older system preference until the visitor explicitly picks a theme.
    if (root.dataset.preference !== 'system') return;
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => {
      if (root.dataset.preference !== 'system') return;
      setSettings(current => ({ ...(current ?? defaults), theme: system.matches ? 'dark' : 'light' }));
    };
    system.addEventListener('change', follow);
    return () => system.removeEventListener('change', follow);
  }, []);

  useLayoutEffect(() => {
    if (!settings) return;
    const { theme, locale } = settings;
    const root = document.documentElement;
    root.lang = root.dataset.locale = locale;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    root.dataset.theme = theme;
  }, [settings]);

  function update(change: Partial<Settings>, origin?: HTMLElement) {
    const root = document.documentElement;
    if (change.theme) root.dataset.preference = change.theme;
    const apply = () => setSettings(current => ({ ...(current ?? defaults), ...change }));
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (origin) {
        const { left, top, width, height } = origin.getBoundingClientRect();
        root.style.setProperty('--theme-origin', (left + width / 2) + 'px ' + (top + height / 2) + 'px');
      }
      root.dataset.transition = origin ? 'theme' : 'locale';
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
