import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Markdown from '@/components/Markdown';
import './syntax.css';
import { getNote, getNoteAssetPath, getNotes } from '@/lib/postContent';

export function generateStaticParams() {
  return getNotes().map((note) => ({ slug: note.slug }));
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
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-serif font-bold text-primary mb-2">{note.title}</h1>
      {note.date && <p className="text-sm text-neutral-500 mb-8">{note.date}</p>}
      <Markdown technical asset={file => getNoteAssetPath(slug, file)}>{note.content}</Markdown>
    </article>
  );
}
