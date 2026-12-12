import { notFound } from 'next/navigation';
import { hasTranslation, pageSlugs, readMarkdown, type PageInfo } from '@/lib/content';
import { Localized } from '@/lib/preferences';
import { archiveMarkdown } from '@/lib/news';
import Markdown from '@/components/Markdown';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return pageSlugs().map(slug => ({ slug }));
}

function page(slug: string, locale: 'en' | 'zh' = 'en') {
  if (!pageSlugs().includes(slug)) notFound();
  return readMarkdown<PageInfo>(slug + '.md', locale);
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { data } = page(slug);
  return { title: data.title || slug, description: data.description };
}

export default async function MarkdownPage({ params }: Props) {
  const { slug } = await params;
  const original = page(slug);
  function render({ data, content }: typeof original) {
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-serif font-bold text-primary mb-4">{data.title || original.data.title || slug}</h1>
        {data.action_links?.map(link => (
          <a key={link.href} href={link.href} className="inline-block mr-3 mb-6 text-accent" target="_blank" rel="noopener noreferrer">{link.label}</a>
        ))}
        {data.description && <p className="text-lg text-neutral-600 dark:text-neutral-500 mb-8">{data.description}</p>}
        <Markdown>{slug === 'news' ? archiveMarkdown(content) : content}</Markdown>
      </article>
    );
  }
  return hasTranslation(slug + '.md')
    ? <Localized en={render(original)} zh={render(page(slug, 'zh'))} />
    : render(original);
}
