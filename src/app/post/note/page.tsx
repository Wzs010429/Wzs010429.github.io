import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, FileText } from 'lucide-react';
import PageShell from '@/components/layout/PageShell';
import { getNotes } from '@/lib/postContent';
import { Localized } from '@/lib/preferences';
import styles from '../post.module.css';

const description = { en: 'Lecture notes, reading journals and short essays.', zh: '课程笔记、阅读记录与短文。' };
export const metadata: Metadata = { title: 'Notes', description: description.en };

export default function NoteIndexPage() {
  const notes = getNotes();

  return (
    <PageShell path="post/note" title={{ en: 'Notes', zh: '笔记' }} description={description} narrow>
      <ul className={styles.notes}>
        {notes.map(({ slug, date, title, summary }) => (
          <li key={slug}>
            <Link href={`/post/note/${slug}`} className={styles.note}>
              <FileText aria-hidden="true" className={styles.file} size={22} />
              <div>
                <div className={styles.meta}>
                  <span>{slug}.md</span>
                  {date && <time dateTime={date}>{date}</time>}
                </div>
                <h2>{title}</h2>
                {summary && <p>{summary}</p>}
              </div>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {!notes.length && <Localized en="No notes yet." zh="还没有笔记。" />}
    </PageShell>
  );
}
