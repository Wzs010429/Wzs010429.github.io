import type { Metadata } from 'next';
import './globals.css';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import Cursor from '@/components/layout/Cursor';
import BootScreen from '@/components/layout/BootScreen';
import { getGalleryAlbums } from '@/lib/collections';
import { PreferencesProvider } from '@/lib/preferences';
import { readBios, menuPages, publications } from '@/lib/content';

function identity() {
  const { en, zh } = readBios();
  const title = [...new Set([en.data.name, zh.data.name])].join(' ');
  return { ...en.data, title };
}

export function generateMetadata(): Metadata {
  const { title, name, description, favicon, institution } = identity();
  return {
    title: { default: title, template: '%s | ' + title },
    description,
    keywords: [name, 'PhD', 'Research', institution],
    authors: [{ name }], creator: name, publisher: name,
    icons: { icon: favicon },
    openGraph: { type: 'website', locale: 'en_US', title, description, siteName: title },
  };
}

// Apply the saved theme before first paint, including values saved by the previous site.
const bootstrap = `
  (() => {
    const root = document.documentElement;
    let theme = 'dark';
    try {
      if (localStorage.getItem('locale-storage') === 'zh') root.lang = 'zh';
      const stored = JSON.parse(localStorage.getItem('theme-storage'))?.state?.theme;
      if (stored === 'light' || stored === 'system') theme = stored;
    } catch {}
    root.dataset.locale = root.lang;
    root.dataset.preference = theme;
    const dark = theme === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    root.classList.add(root.dataset.theme);
    // Play the boot screen once per browser session, and never for visitors who prefer less motion.
    let booted = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { booted = booted || !!sessionStorage.getItem('zw-booted'); } catch { booted = true; }
    root.dataset.boot = booted ? 'done' : 'run';
  })();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { title, last_updated } = identity();
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preload" as="font" type="font/woff2" href="/fonts/lora.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/jetbrains-mono.woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      </head>
      <body className="font-sans antialiased">
        <PreferencesProvider>
          <BootScreen papers={publications().length} albums={getGalleryAlbums().length} />
          <Cursor />
          <Navigation siteTitle={title} pages={menuPages()} />
          <main className="min-h-screen" style={{ paddingTop: 'var(--nav-height)' }}>{children}</main>
          <Footer lastUpdated={last_updated} />
        </PreferencesProvider>
      </body>
    </html>
  );
}
