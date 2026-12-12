'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand, Images, LayoutGrid, Rows2, X } from 'lucide-react';
import { Localized, usePreferences } from '@/lib/preferences';
import type { GalleryAlbum } from '@/lib/collections';
import styles from './photos.module.css';
import collection from '../../collections.module.css';

export default function PhotoGrid({ images, title, date }: Pick<GalleryAlbum, 'images' | 'title' | 'date'>) {
  const zh = usePreferences().locale === 'zh';
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [large, setLarge] = useState(false);
  const count = images.length;

  if (!count) return <Localized en="No photos yet." zh="还没有照片。" />;

  function move(delta: number) {
    setIndex(previous => (previous + delta + count) % count);
  }

  return (
    <>
      <div className={collection.meta}>
        <span><Images size={16} aria-hidden="true" />
          <Localized en={`${count} ${count === 1 ? 'photo' : 'photos'}`} zh={`${count} 张照片`} />
        </span>
        {date && <time dateTime={date}>{date}</time>}
        {count > 1 && (
          <div className={styles.layout} role="group" aria-label={zh ? '照片布局' : 'Photo layout'}>
            <button type="button" aria-pressed={!large} aria-label={zh ? '网格' : 'Grid view'} onClick={() => setLarge(false)}>
              <LayoutGrid size={17} aria-hidden="true" />
            </button>
            <button type="button" aria-pressed={large} aria-label={zh ? '单列大图' : 'Large photos'} onClick={() => setLarge(true)}>
              <Rows2 size={17} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <div className={styles.grid} data-large={large || undefined}>
        {images.map((src, i) => (
          <button key={src} type="button" aria-haspopup="dialog"
            aria-label={zh ? `放大第 ${i + 1} 张照片` : `Enlarge photo ${i + 1}`}
            onClick={event => {
              trigger.current = event.currentTarget;
              setIndex(i);
              dialog.current?.showModal();
            }}>
            <Image src={src} alt={`${title} · ${i + 1}`} fill sizes={large ? '100vw' : '(max-width: 720px) 100vw, 530px'} />
            <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <Expand size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-label={title} className={styles.viewer}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft') move(-1);
          if (event.key === 'ArrowRight') move(1);
          if (event.key === 'Home') setIndex(0);
          if (event.key === 'End') setIndex(count - 1);
        }}>
        <div className={styles.controls}>
          <span aria-live="polite" aria-atomic="true">{index + 1} / {count}</span>
          <strong>{title}</strong>
          <button type="button" aria-label={zh ? '关闭' : 'Close'} onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className={styles.stage}
          onTouchStart={({ touches }) => {
            touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          }}
          onTouchEnd={({ changedTouches }) => {
            if (!touch.current) return;
            const dx = changedTouches[0].clientX - touch.current.x;
            const dy = changedTouches[0].clientY - touch.current.y;
            if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(dx < 0 ? 1 : -1);
            touch.current = null;
          }}>
          <Image key={images[index]} src={images[index]} alt={`${title} · ${index + 1}`} fill sizes="100vw" />
        </div>
        {count > 1 && <>
          <button type="button" className={styles.previous} aria-label={zh ? '上一张' : 'Previous photo'} onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className={styles.next} aria-label={zh ? '下一张' : 'Next photo'} onClick={() => move(1)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </>}
      </dialog>
    </>
  );
}
