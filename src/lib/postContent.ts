import fs from 'fs';
import path from 'path';
import { readMarkdown } from './content';

interface Post {
  slug: string;
  title: string;
  date?: string;
}

export interface NotePost extends Post {
  summary?: string;
  content: string;
}

export interface GalleryAlbum extends Post {
  description?: string;
  content?: string;
  cover?: string;
  highlight?: string;
  images: string[];
}

type Folder = 'notes' | 'gallery';
const ASSETS = path.join(process.cwd(), 'public', 'post');
const GALLERY_ASSETS_DIR = path.join(ASSETS, 'gallery');

function text(value: unknown): string | undefined {
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

function readPosts(folder: Folder) {
  const directory = path.join(process.cwd(), 'content', folder);
  if (!fs.existsSync(directory)) return [];

  return fs.readdirSync(directory)
    .filter(name => name.endsWith('.md') && !name.startsWith('_'))
    .map(name => {
      const slug = name.slice(0, -3);
      const { data, content } = readMarkdown<Record<string, unknown>>(`${folder}/${name}`);
      return { slug, title: text(data.title) || slug, date: text(data.date), data, content };
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export function getNotes(): NotePost[] {
  return readPosts('notes').map(({ data, ...post }) => ({ ...post, summary: text(data.summary) }));
}

export function getNote(slug: string): NotePost | null {
  return getNotes().find(note => note.slug === slug) ?? null;
}

// Resolve relative Markdown references against the post's public directory.
// A converted WebP may coexist with its original. Keep URL queries and fragments intact.
function assetPath(folder: Folder, slug: string, filename: string): string {
  if (/^(?:[/?#]|https?:\/\/|data:|blob:)/i.test(filename)) return filename;

  const [file] = filename.split(/[?#]/, 1);
  const suffix = filename.slice(file.length);
  const relative = file.replace(/\\/g, '/').replace(/^\.\/+/, '');
  if (!relative || relative.split('/').includes('..')) return filename;

  const webp = relative.replace(/\.(?:jpe?g|png|pdf)$/i, '.webp');
  const useWebp = webp !== relative && fs.existsSync(path.join(ASSETS, folder, slug, webp));
  return `/post/${folder}/${slug}/${useWebp ? webp : relative}${suffix}`;
}

export function getNoteAssetPath(slug: string, filename: string): string {
  return assetPath('notes', slug, filename);
}

export function getGalleryAssetPath(slug: string, filename: string): string {
  return assetPath('gallery', slug, filename);
}

function getAlbumImages(slug: string): string[] {
  const directory = path.join(GALLERY_ASSETS_DIR, slug);
  if (!fs.existsSync(directory)) return [];

  const urls = fs.readdirSync(directory)
    .filter(name => !name.startsWith('.') && /\.(?:jpe?g|png|webp|gif|avif)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map(name => getGalleryAssetPath(slug, name));
  return [...new Set(urls)];
}

export function getGalleryAlbums(): GalleryAlbum[] {
  return readPosts('gallery').map(({ slug, title, date, data, content }) => {
    const images = getAlbumImages(slug);
    const cover = text(data.cover);
    const highlight = text(data.highlight);
    const body = content.trim();
    return {
      slug, title, date, images,
      content: body,
      description: text(data.description) || body,
      cover: cover ? getGalleryAssetPath(slug, cover) : images[0],
      highlight: highlight ? getGalleryAssetPath(slug, highlight) : undefined,
    };
  });
}

export function getGalleryAlbum(slug: string): GalleryAlbum | null {
  return getGalleryAlbums().find(album => album.slug === slug) ?? null;
}

// Static exports have no image server. Only fetch a full gallery image once it is selected.
export async function getHomeSnapshots() {
  const photos = getGalleryAlbums()
    .flatMap(({ slug, title, cover, highlight }) =>
      [cover, highlight].flatMap(src => src ? [{ src, title, href: '/post/gallery/' + slug }] : [])
    )
    .slice(0, 3);

  const { default: sharp } = await import('sharp');
  return Promise.all(photos.map(async photo => {
    const image = path.resolve(process.cwd(), 'public', '.' + photo.src);
    if (!image.startsWith(GALLERY_ASSETS_DIR + path.sep) || !fs.existsSync(image)) return photo;
    const bytes = await sharp(image).rotate().resize(104, 104).webp({ quality: 80 }).toBuffer();
    return { ...photo, thumb: 'data:image/webp;base64,' + bytes.toString('base64') };
  }));
}
