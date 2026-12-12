import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import PageShell from '@/components/layout/PageShell';
import Markdown from '@/components/Markdown';
import { getGalleryAlbum, getGalleryAlbums, getGalleryAssetPath } from '@/lib/postContent';
import { Localized } from '@/lib/preferences';
import PhotoGrid from './PhotoGrid';
import styles from '../../post.module.css';

export function generateStaticParams() {
  return getGalleryAlbums().map(({ slug }) => ({ album: slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ album: string }> }): Promise<Metadata> {
  const { album: slug } = await params;
  const album = getGalleryAlbum(slug);
  return album ? { title: album.title, description: album.description } : {};
}

export default async function GalleryAlbumPage({ params }: { params: Promise<{ album: string }> }) {
  const { album: slug } = await params;
  const album = getGalleryAlbum(slug);
  if (!album) notFound();

  return (
    <PageShell
      path={`post/gallery/${slug}`}
      title={album.title}
      description={album.description}
      aside={<Link href="/post/gallery" className={styles.back}>
        <ArrowLeft size={16} aria-hidden="true" /><Localized en="All albums" zh="全部相册" />
      </Link>}
    >
      {album.content && album.content !== album.description && (
        <Markdown asset={file => getGalleryAssetPath(slug, file)}>{album.content}</Markdown>
      )}
      <PhotoGrid title={album.title} images={album.images} date={album.date} />
    </PageShell>
  );
}
