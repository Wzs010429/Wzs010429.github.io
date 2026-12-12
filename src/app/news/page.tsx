import { archiveMarkdown } from '@/lib/news';
import type { Metadata } from 'next';
import { getMarkdownContent, getPageConfig } from '@/lib/content';
import { getConfig } from '@/lib/config';
import { getRuntimeI18nConfig } from '@/lib/i18n/config';
import DynamicPageClient, { type DynamicPageLocaleData } from '@/components/pages/DynamicPageClient';
import type { TextPageConfig } from '@/types/page';

export const metadata: Metadata = {
  title: 'News',
  description: 'All news updates.',
};

export default function NewsPage() {
  const runtime = getRuntimeI18nConfig(getConfig().i18n);
  const dataByLocale: Record<string, DynamicPageLocaleData> = {};
  for (const locale of runtime.locales) {
    const config = getPageConfig<TextPageConfig>('news-page', locale) || {
      type: 'text', title: 'News', source: 'news.md',
    };
    dataByLocale[locale] = { type: 'text', config, content: archiveMarkdown(getMarkdownContent(config.source, locale)) };
  }
  return <DynamicPageClient dataByLocale={dataByLocale} defaultLocale={runtime.defaultLocale} />;
}
