import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Camera, Images } from 'lucide-react';
import PageShell from '@/components/layout/PageShell';
import { getGalleryAlbums } from '@/lib/collections';
import { Localized } from '@/lib/preferences';
import styles from '../collections.module.css';

const description = { en: 'Photos from conferences and travels.', zh: '学术会议与旅途中的照片。' };
export const metadata: Metadata = { title: 'Gallery', description: description.en };

export default function GalleryPage() {
  const albums = getGalleryAlbums();

  return (
    <PageShell path="gallery" title={{ en: 'Gallery', zh: '相册' }} description={description}>
      <div className={styles.collections}>
        {albums.map(({ slug, title, date, images, cover, highlight, description }) => {
          const previews = [...new Set([cover, highlight, ...images].filter((src): src is string => !!src))].slice(0, 3);
          return (
            <Link key={slug} href={`/gallery/${slug}`} className={styles.collection}>
              <div className={styles.meta}>
                {date && <time dateTime={date}>{date}</time>}
                <span><Images size={15} aria-hidden="true" />
                  <Localized en={`${images.length} ${images.length === 1 ? 'photo' : 'photos'}`} zh={`${images.length} 张照片`} />
                </span>
              </div>
              <div className={styles.previews}>
                {previews.map(src => (
                  <span key={src}><Image src={src} alt="" fill sizes="(max-width: 720px) 66vw, 350px" /></span>
                ))}
                {!previews.length && <Camera aria-hidden="true" />}
              </div>
              <div className={styles.caption}>
                <h2>{title}<ArrowUpRight size={20} aria-hidden="true" /></h2>
                {description && <p>{description}</p>}
              </div>
            </Link>
          );
        })}
      </div>
      {!albums.length && <Localized en="No albums yet." zh="还没有相册。" />}
    </PageShell>
  );
}
