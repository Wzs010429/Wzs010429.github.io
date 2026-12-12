'use client';

import { useEffect, useState } from 'react';
import { ListTree } from 'lucide-react';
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
      // Several links near the footer can land at the same scroll position.
      const target = end && headings.find(h => h?.matches(':target') && h.getBoundingClientRect().top >= 0);
      const active = headings.filter(h => h && h.getBoundingClientRect().top < window.innerHeight * 0.32);
      setCurrent((end ? target || headings.at(-1) : active.at(-1))?.id ?? sections[0].id);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
    };
  }, [sections]);

  return (
    <nav className={styles.index} aria-label={label}>
      <div><ListTree size={16} aria-hidden />{label}</div>
      {sections.map(({ id, title }, i) => (
        <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>
          <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>{title}
        </a>
      ))}
    </nav>
  );
}
