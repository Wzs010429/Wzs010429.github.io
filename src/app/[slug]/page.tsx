import { notFound } from 'next/navigation';
import { ArrowUpRight, Download } from 'lucide-react';
import { applyTerms, hasTranslation, pageSlugs, readMarkdown, type PageInfo } from '@/lib/content';
import { Localized } from '@/lib/preferences';
import { archiveMarkdown } from '@/lib/news';
import Markdown from '@/components/Markdown';
import PageShell from '@/components/layout/PageShell';
import SectionNav from './SectionNav';
import { sectionsFor, records, groupRecords } from './records';
import styles from './document.module.css';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return pageSlugs().map(slug => ({ slug }));
}

function page(slug: string, locale: 'en' | 'zh' = 'en') {
  if (!pageSlugs().includes(slug)) notFound();
  const { data, content } = readMarkdown<PageInfo>(slug + '.md', locale);
  let body = content;
  const links = [...(data.action_links || [])];

  // Move a standalone line of local CV downloads into the header. Leave prose intact.
  if (slug === 'cv') {
    const [first] = content.split('\n', 1);
    const pdfLink = /\[([^\]]+)\]\((\/(?!\/)[^\s)]+\.pdf)\)/gi;
    if (!first.replace(pdfLink, '').replace(/[\s·]/g, '')) {
      for (const [, label, href] of first.matchAll(pdfLink)) links.push({ label, href });
      body = content.slice(first.length).trimStart();
    }
  }

  if (slug === 'news') {
    const seen = new Set<string>();
    body = archiveMarkdown(content, locale).replace(/^-\s+\*\*(\d{4})-\d{2}\*\*/gm, (item, year) => {
      if (seen.has(year)) return item;
      seen.add(year);
      return '\n## ' + year + '\n\n' + item;
    });
  }

  if (locale === 'zh' && !hasTranslation(slug + '.md')) body = applyTerms(body, data.zh?.terms);

  const sections = sectionsFor(body);
  return { data, body, links, sections };
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { data } = page(slug);
  return { title: data.title || slug, description: data.description };
}

function Actions({ links }: Pick<ReturnType<typeof page>, 'links'>) {
  return (
    <div className={styles.actions}>
      {links.map(({ href, label }) => {
        const download = /^\/(?!\/).+\.pdf$/i.test(href);
        const Icon = download ? Download : ArrowUpRight;
        return (
          <a key={href} href={href} download={download} target={download ? undefined : '_blank'} rel="noopener noreferrer">
            <Icon size={16} aria-hidden />{label}
          </a>
        );
      })}
    </div>
  );
}

function Document({ slug, source, lang }: { slug: string; source: ReturnType<typeof page>; lang: string }) {
  const { body, sections } = source;
  const indexed = sections.length > 1;
  return (
    <div className={indexed ? styles.columns : undefined}>
      {indexed && <SectionNav sections={sections} />}
      <article className={styles.document} data-page={slug} lang={lang}>
        <Markdown components={records(slug, sections, lang === 'zh' ? 'zh' : 'en')} rehypePlugins={groupRecords(slug)}>{body}</Markdown>
      </article>
    </div>
  );
}

export default async function MarkdownPage({ params }: Props) {
  const { slug } = await params;
  const en = page(slug);
  const translated = hasTranslation(slug + '.md');
  const zh = translated || en.data.zh ? page(slug, 'zh') : undefined;
  const title = en.data.title || slug;
  const zhTitle = (translated && zh?.data.title) || en.data.zh?.title || en.data.nav_zh || title;
  const zhDescription = (translated && zh?.data.description) || en.data.zh?.description;
  const hasLinks = en.links.length || zh?.links.length;

  return (
    <PageShell
      path={slug}
      title={{ en: title, zh: zhTitle }}
      description={zhDescription ? { en: en.data.description || '', zh: zhDescription } : en.data.description}
      narrow={en.sections.length < 2 && (zh?.sections.length ?? 0) < 2}
      aside={hasLinks ? <Localized en={<Actions links={en.links} />} zh={<Actions links={zh?.links || en.links} />} /> : undefined}
    >
      {zh ? (
        <Localized en={<Document slug={slug} source={en} lang="en" />} zh={<Document slug={slug} source={zh} lang="zh" />} />
      ) : <Document slug={slug} source={en} lang="en" />}
    </PageShell>
  );
}
