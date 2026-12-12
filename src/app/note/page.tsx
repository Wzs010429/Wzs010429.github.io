import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, FileCode2 } from 'lucide-react';
import PageShell from '@/components/layout/PageShell';
import { getNotes } from '@/lib/collections';
import { Localized } from '@/lib/preferences';
import styles from '../collections.module.css';

const description = { en: 'Lecture notes, reading journals and short essays.', zh: '课程笔记、阅读记录与短文。' };
export const metadata: Metadata = { title: 'Notes', description: description.en };

export default function NoteIndexPage() {
  const notes = getNotes();

  return (
    <PageShell path="note" title={{ en: 'Notes', zh: '笔记' }} description={description} narrow>
      <ul className={styles.notes}>
        {notes.map(({ slug, date, title, summary }) => (
          <li key={slug}>
            <Link href={`/note/${slug}`} className={styles.note}>
              <div className={styles.toolbar}>
                <span><FileCode2 size={16} aria-hidden="true" />{slug}.md</span>
                <span><Localized en="Read note" zh="阅读笔记" /><ArrowUpRight size={16} aria-hidden="true" /></span>
              </div>
              <div className={styles.fields}>
                <div><span aria-hidden="true">title</span><h2>{title}</h2></div>
                {date && <div><span aria-hidden="true">date</span><time dateTime={date}>{date}</time></div>}
                {summary && <div><span aria-hidden="true">summary</span><p>{summary}</p></div>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {!notes.length && <Localized en="No notes yet." zh="还没有笔记。" />}
    </PageShell>
  );
}
