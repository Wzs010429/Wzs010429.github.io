'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import type { SiteConfig } from '@/lib/config';
import { Publication } from '@/types/publication';
import { CardPageConfig, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  view_all_href?: string;
  content?: string;
  publications?: Publication[];
  items?: NewsItem[];
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  hobbies?: string[];
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const locale = useLocaleStore((state) => state.locale);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;

  if (!data) {
    return null;
  }

  // Give the terminal all three columns when it finishes the two-column homepage.
  const onlyPage = data.pagesToShow.length === 1 && data.pagesToShow[0];
  const last = onlyPage && onlyPage.type === 'about' && onlyPage.sections.at(-1);
  const fullWidthNews = last && last.type === 'list' && last.id === 'news' ? last : null;
  const renderNews = (section: SectionConfig) => (
    <News
      key={section.id}
      items={section.items || []}
      title={section.title}
      limit={section.limit}
      showViewAll={Boolean(section.view_all_href)}
      viewAllHref={section.view_all_href}
    />
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-background min-h-screen">
      <AnimatePresence mode="wait">
        <motion.div
          key={locale}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-12"
        >
          <div className="lg:col-span-1">
            <Profile
              author={data.author}
              social={data.social}
              features={data.features}
              researchInterests={data.researchInterests}
              hobbies={data.hobbies}
            />
          </div>

          <div className="lg:col-span-2 space-y-8">
            {data.pagesToShow.map((page) => (
              <section key={page.id} id={page.id} className="scroll-mt-24 space-y-8">
                {page.type === 'about' && page.sections.map((section: SectionConfig) => {
                  switch (section.type) {
                    case 'markdown':
                      return (
                        <About
                          key={section.id}
                          content={section.content || ''}
                          title={section.title}
                        />
                      );
                    case 'publications':
                      return (
                        <SelectedPublications
                          key={section.id}
                          publications={section.publications || []}
                          title={section.title}
                          enableOnePageMode={data.enableOnePageMode}
                        />
                      );
                    case 'list':
                      return section === fullWidthNews ? null : renderNews(section);
                    default:
                      return null;
                  }
                })}
                {page.type === 'publication' && (
                  <PublicationsList
                    config={page.config}
                    publications={page.publications}
                    embedded={true}
                  />
                )}
                {page.type === 'text' && (
                  <TextPage
                    config={page.config}
                    content={page.content}
                    embedded={true}
                  />
                )}
                {page.type === 'card' && (
                  <CardPage
                    config={page.config}
                    embedded={true}
                  />
                )}
              </section>
            ))}
          </div>
          {fullWidthNews && (
            <div className="min-w-0 lg:col-span-3">{renderNews(fullWidthNews)}</div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
