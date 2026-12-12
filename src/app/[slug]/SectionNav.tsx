'use client';

import { useEffect, useState } from 'react';
import { usePreferences } from '@/lib/preferences';
import styles from './document.module.css';

type Section = { id: string; title: string };

export default function SectionNav({ sections }: { sections: Section[] }) {
  const [current, setCurrent] = useState(sections[0].id);
  const { locale } = usePreferences();
  const label = locale === 'zh' ? '本页目录' : 'On this page';

  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id));
    function update() {
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const active = headings.filter(h => h && h.getBoundingClientRect().top < window.innerHeight * 0.32);
      setCurrent((end ? headings.at(-1) : active.at(-1))?.id ?? sections[0].id);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections]);

  return (
    <nav className={styles.index} aria-label={label}>
      <div>{label}</div>
      {sections.map(({ id, title }) => (
        <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>{title}</a>
      ))}
    </nav>
  );
}
