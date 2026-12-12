import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileCode2 } from 'lucide-react';
import PageShell from '@/components/layout/PageShell';
import Markdown from '@/components/Markdown';
import { getNote, getNoteAssetPath, getNotes } from '@/lib/collections';
import { Localized } from '@/lib/preferences';
import styles from '../../collections.module.css';
import './syntax.css';

export function generateStaticParams() {
  return getNotes().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  return note ? { title: note.title, description: note.summary } : {};
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  return (
    <PageShell
      path={`note/${slug}`}
      title={note.title}
      description={note.summary}
      aside={<Link href="/note" className={styles.back}>
        <ArrowLeft size={16} aria-hidden="true" /><Localized en="All notes" zh="全部笔记" />
      </Link>}
      narrow
    >
      <article className={styles.reader}>
        <div className={styles.toolbar}>
          <span><FileCode2 size={16} aria-hidden="true" />{slug}.md</span>
          {note.date && <time dateTime={note.date}>{note.date}</time>}
        </div>
        <div className={styles.body}>
          <Markdown technical asset={file => getNoteAssetPath(slug, file)}>{note.content}</Markdown>
        </div>
      </article>
    </PageShell>
  );
}
