'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePreferences } from '@/lib/preferences';
import { useMessages } from '@/lib/i18n/useMessages';
import type { Publication } from '@/types/publication';
import PublicationsList from '@/components/publications/PublicationsList';
import Paper from '@/components/publications/Paper';
import s from '@/components/publications/Papers.module.css';

export default function SelectedPublications({ publications, limit }: { publications: Publication[]; limit: number }) {
  const [all, setAll] = useState(false);
  const [expanded, setExpanded] = useState('');
  const zh = usePreferences().locale === 'zh';
  const labels = useMessages().publications;
  const selected = publications.filter(pub => pub.selected).slice(0, limit);

  return (
    <section id="publications" className="home-section">
      <div className="home-heading">
        <h2>{labels.title}</h2>
        <Link href="/publications">{zh ? '论文检索' : 'Search papers'} <ArrowUpRight size={16} /></Link>
      </div>
      <div className={s.switcher}>
        <div className={s.tabs} data-all={all}>
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>{zh ? '精选' : 'Selected'}</button>
          <button type="button" aria-pressed={all} onClick={() => { setExpanded(''); setAll(true); }}>{zh ? '全部论文' : 'All papers'}</button>
        </div>
        <output className={s.count}>{all ? publications.length : selected.length} {zh ? '篇论文' : 'papers'}</output>
      </div>
      {all ? <PublicationsList publications={publications} embedded /> : (
        <div className={s.selection}>
          {Array.from({ length: Math.ceil(selected.length / 2) }, (_, row) => (
            <div className={s.pair} key={row}>
              {selected.slice(row * 2, row * 2 + 2).map(pub => (
                <Paper key={pub.id} featured pub={pub} open={expanded === pub.id}
                  toggle={() => setExpanded(expanded === pub.id ? '' : pub.id)} />
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
