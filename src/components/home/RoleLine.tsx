'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { usePreferences } from '@/lib/preferences';

type Props = { title: string; institution: string; lines?: string[] };

export default function RoleLine({ title, institution, lines = [] }: Props) {
  const zh = usePreferences().locale === 'zh';
  const identity = title + ' @ ' + institution;
  const [frame, setFrame] = useState({ index: 0, count: Array.from(identity).length, deleting: false });
  const [paused, setPaused] = useState(false);
  const [motion, setMotion] = useState(false);
  const [inView, setInView] = useState(false);
  const line = useRef<HTMLParagraphElement>(null);
  const rotating = motion && lines.length > 0;
  const index = rotating ? frame.index : 0;
  const parts = index ? lines[index - 1].split('**') : [title + ' ', '@', ' ' + institution];
  const length = Array.from(parts.join('')).length;
  const count = rotating && !paused ? frame.count : length;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMotion(!media.matches);
    sync();
    media.addEventListener('change', sync);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    if (line.current) observer.observe(line.current);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!rotating || paused || !inView) return;
    // Keep the affiliation readable on first paint and give it the longest hold.
    const full = count === length;
    const deleting = full || frame.deleting;
    const delay = full ? (index === 0 ? 3400 : 2300)
      : deleting ? (zh ? 55 : 32) : count === 0 ? 110 : (zh ? 105 : 60);
    const timer = window.setTimeout(() => {
      if (deleting && count === 1) {
        setFrame({ index: (index + 1) % (lines.length + 1), count: 0, deleting: false });
      } else {
        setFrame({ index, count: count + (deleting ? -1 : 1), deleting });
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [rotating, paused, inView, index, count, length, frame.deleting, lines.length, zh]);

  const label = paused ? (zh ? '继续轮播' : 'Resume rotation') : (zh ? '暂停轮播' : 'Pause rotation');
  const Icon = paused ? Play : Pause;
  let offset = 0;

  return (
    <p ref={line} className="prompt role-line" data-paused={paused || undefined}>
      <span aria-hidden="true" className="role-prefix">$<Icon size={14} /></span>
      <span className="role-text" aria-hidden="true" data-hold={count === length || undefined}>
        {parts.map((part, i) => {
          const letters = Array.from(part);
          const shown = letters.slice(0, Math.max(0, count - offset)).join('');
          offset += letters.length;
          if (!index && i === 1) return <i key={i}>{shown}</i>;
          const emphasis = index ? i % 2 === 1 : i === 2;
          return emphasis ? <strong key={i}>{shown}</strong> : <span key={i}>{shown}</span>;
        })}<b />
      </span>
      <span className="sr-only">{identity}</span>
      {rotating && <button type="button" aria-label={label} title={label} onClick={() => {
        setFrame({ index, count: length, deleting: false });
        setPaused(!paused);
      }} />}
    </p>
  );
}
