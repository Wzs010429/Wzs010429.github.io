'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { usePreferences } from '@/lib/preferences';
import { useMessages } from '@/lib/i18n/useMessages';

export default function Footer({ lastUpdated }: { lastUpdated: string }) {
  const { locale } = usePreferences();
  const messages = useMessages();
  const [showStats, setShowStats] = useState(false);
  useEffect(() => {
    setShowStats(!['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname));
  }, []);

  const date = new Date(lastUpdated);
  const resolvedLastUpdated = Number.isNaN(date.getTime()) ? lastUpdated : date.toLocaleDateString(locale, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });

  return (
    <footer className="border-t border-[var(--line)] bg-[var(--panel)]">
      <div className="site-width py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="text-xs text-neutral-500">
            {messages.footer.lastUpdated}: {resolvedLastUpdated}
          </p>
          <p className="text-xs text-neutral-500 font-mono">
            {locale === 'zh' ? '极客永不认输 · Still compiling...' : 'Geeks never give up · Still compiling...'} 🔥
          </p>
        </div>
        {showStats && <div className="mt-2 text-center text-xs text-neutral-500">
          <span id="busuanzi_container_site_pv">
            <span id="busuanzi_value_site_pv"></span> {locale === 'zh' ? '次访问' : 'visits'}
          </span>
          <span className="mx-2">|</span>
          <span id="busuanzi_container_site_uv">
            <span id="busuanzi_value_site_uv"></span> {locale === 'zh' ? '位访客' : 'visitors'}
          </span>
        </div>}
      </div>
      {showStats && <Script
        async
        src="https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js"
        strategy="afterInteractive"
      />}
    </footer>
  );
}
