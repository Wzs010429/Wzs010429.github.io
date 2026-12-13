'use client';

import { useEffect } from 'react';
import { usePreferences } from '@/lib/preferences';

// Static pages ship one <title>. Swap its page part when the visitor reads in Chinese.
// Next can stream the <title> in after hydration, so re-apply for a moment if it is replaced.
export default function TabTitle({ en, zh }: { en: string; zh: string }) {
  const { locale } = usePreferences();
  useEffect(() => {
    const wanted = locale === 'zh' ? zh : en;
    const apply = () => {
      if (!document.title) return;
      const parts = document.title.split(' | ');
      if (parts[0] === wanted && parts.length > 1) return;
      const site = parts.length > 1 ? parts.slice(1).join(' | ') : parts[0];
      document.title = wanted + ' | ' + site;
    };
    apply();
    const watch = new MutationObserver(apply);
    watch.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    const stop = setTimeout(() => watch.disconnect(), 3000);
    return () => { watch.disconnect(); clearTimeout(stop); };
  }, [locale, en, zh]);
  return null;
}
