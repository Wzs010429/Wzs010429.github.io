import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Camera, NotebookPen } from 'lucide-react';
import PageShell from '@/components/layout/PageShell';
import { getGalleryAlbums, getNotes } from '@/lib/postContent';
import { Localized } from '@/lib/preferences';
import styles from './post.module.css';

export const metadata: Metadata = {
  title: 'Posts',
  description: 'Study notes and photographs from conferences and travels.',
};

export default function PostPage() {
  const notes = getNotes();
  const albums = getGalleryAlbums();
  const cover = albums.find(album => album.highlight)?.highlight || albums[0]?.cover;

  return (
    <PageShell path="post" title={{ en: 'Posts', zh: '随记' }}>
      <div className={styles.collections}>
        <Link className={styles.collection} href="/post/note">
          <div className={styles.notebook}>
            <NotebookPen size={30} aria-hidden="true" />
            {notes[0] && <span>{notes[0].title}</span>}
          </div>
          <h2><Localized en="Notes" zh="笔记" /><ArrowUpRight aria-hidden="true" /></h2>
          <p><Localized en="Lecture notes and reading journals." zh="课程笔记与阅读随记。" /></p>
        </Link>
        <Link className={styles.collection} href="/post/gallery">
          <div className={styles.postcard}>
            {cover ? <Image src={cover} alt="" fill sizes="(max-width: 720px) 100vw, 520px" /> : <Camera aria-hidden="true" />}
          </div>
          <h2><Localized en="Gallery" zh="相册" /><ArrowUpRight aria-hidden="true" /></h2>
          <p><Localized en="Photos from conferences and travels." zh="学术会议与旅途中的照片。" /></p>
        </Link>
      </div>
    </PageShell>
  );
}
