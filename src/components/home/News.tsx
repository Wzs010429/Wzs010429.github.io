'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight, ChevronDown, ChevronRight, ExternalLink, FileText, FolderOpen,
  GitBranch, GraduationCap, Library, ListFilter, MapPin, Newspaper, Search,
  SquareTerminal, Trophy, X,
} from 'lucide-react';
import { usePreferences } from '@/lib/preferences';
import { useMessages } from '@/lib/i18n/useMessages';
import { readEvent, type NewsItem } from '@/lib/news';
import styles from './News.module.css';

interface NewsProps {
  items: NewsItem[];
  title?: string;
  limit?: number;
}

const categories = {
  paper: { labels: ['Publication', '论文'], Icon: FileText },
  award: { labels: ['Award', '奖项'], Icon: Trophy },
  academic: { labels: ['Academic', '学业'], Icon: GraduationCap },
  travel: { labels: ['Travel', '访问'], Icon: MapPin },
  service: { labels: ['Service', '服务'], Icon: Library },
  news: { labels: ['News', '动态'], Icon: Newspaper },
};
const actions: Record<string, string[]> = {
  accepted: ['Accepted', '录用'], nominated: ['Nominated', '提名'], won: ['Awarded', '获奖'],
  passed: ['Passed', '通过'], offered: ['PhD offer', '博士录取'], visited: ['Visited', '访问'],
  attended: ['Attended', '参会'], graduated: ['Graduated', '毕业'], joined: ['Joined', '加入'],
  presented: ['Presented', '报告'], volunteered: ['Volunteer', '志愿服务'],
};

function categoryFor(key: string) {
  return Object.hasOwn(categories, key) ? categories[key as keyof typeof categories] : categories.news;
}

function month(date: string, zh: boolean) {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(date);
  if (!match) return date;
  const [, year, mm] = match;
  return zh ? year + '年' + Number(mm) + '月'
    : 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[Number(mm) - 1] + ' ' + year;
}

function AucklandClock({ zh }: { zh: boolean }) {
  const [time, setTime] = useState('--:--:--');
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Pacific/Auckland', hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className={styles.clock}>
      <i /> {zh ? '奥克兰' : 'Auckland'} <time>{time}</time>
    </span>
  );
}

function Prompt({ command, searching }: { command: string; searching: boolean }) {
  const line = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!line.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(line.current);
    return () => observer.disconnect();
  }, []);

  // Keep the whole command in the DOM. A search should echo each keystroke immediately.
  return (
    <span ref={line} aria-hidden="true">
      <ChevronRight size={17} />
      <span key={searching ? 'search' : command} className={styles.command}
        data-typing={visible && !searching || undefined}
        style={{ '--cells': Math.min(command.length, 64) } as CSSProperties}>
        <code title={command}>{command}</code><i />
      </span>
    </span>
  );
}

export default function News({ items, title, limit = 6 }: NewsProps) {
  const { home } = useMessages();
  const zh = usePreferences().locale === 'zh';
  const lang = zh ? 1 : 0;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [preview, setPreview] = useState('');
  const [scroll, setScroll] = useState<'more' | 'end' | 'none'>('none');
  const scrollArea = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const events = useMemo(() => items.map(readEvent), [items]);
  const choices = Array.from(new Set(events.map(event => event.category)));
  const needle = query.trim().toLowerCase();
  const matches = events.filter(event => {
    if (category && event.category !== category) return false;
    if (!needle) return true;
    return [
      event.date, month(event.date, zh), event.title, event.text, categoryFor(event.category).labels[lang],
      actions[event.action]?.[lang], event.category,
    ].join(' ').toLowerCase().includes(needle);
  });

  useEffect(() => {
    const viewport = scrollArea.current;
    if (!viewport) return;
    viewport.scrollTop = 0;
    setPreview('');
    const refresh = () => {
      const max = viewport.scrollHeight - viewport.clientHeight;
      setScroll(max <= 1 ? 'none' : viewport.scrollTop >= max - 1 ? 'end' : 'more');
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(viewport);
    if (list.current) observer.observe(list.current);
    viewport.addEventListener('scroll', refresh);
    return () => {
      observer.disconnect();
      viewport.removeEventListener('scroll', refresh);
    };
  }, [query, category, items]);

  function pageThroughNews() {
    const viewport = scrollArea.current;
    if (!viewport) return;
    const step = Math.max(1, viewport.clientHeight - 50);
    viewport.scrollTo({
      top: scroll === 'end' ? 0 : viewport.scrollTop + step,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  const command = preview || ('cat ' + (category ? category + '/' : '') + '*.md' +
    (needle ? ' | grep -i ' + JSON.stringify(query.trim()) : ' | sort -r'));
  const heading = title || home.news;
  const filterLabel = zh ? '按类别筛选' : 'Filter by category';
  const searchLabel = zh ? '搜索动态' : 'Search news';

  return (
    <section id="news" aria-label={heading} className={'home-section ' + styles.section}>
      <div className={styles.heading}>
        <h2>{heading}<span aria-hidden="true">NEWS</span></h2>
        <Link href="/news">{home.viewAll} <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.window}>
        <div className={styles.titleBar}>
          <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
          <code><span>&gt;_</span> const wzs = new Terminal(<em>&apos;research&apos;</em>)</code>
          <AucklandClock zh={zh} />
        </div>
        <div className={styles.pathBar}>
          <div className={styles.path} aria-hidden="true">
            <SquareTerminal size={15} />
            <span>wzs<span>@</span>auckland</span>
            <FolderOpen size={15} />~/research/news
            <span className={styles.branch}><GitBranch size={13} />main</span>
          </div>
          <div className={styles.tools}>
            <label className={styles.filter}>
              <ListFilter size={14} />
              <select aria-label={filterLabel} value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">{zh ? '全部类别' : 'All types'}</option>
                {choices.map(key => <option key={key} value={key}>{categoryFor(key).labels[lang]}</option>)}
              </select>
              <ChevronDown size={13} />
            </label>
            <div className={styles.search}>
              <Search size={14} />
              <input ref={search} type="text" autoComplete="off" spellCheck={false} aria-label={searchLabel}
                placeholder={zh ? 'grep 搜索…' : 'grep news…'} value={query}
                onChange={e => setQuery(e.target.value)} onKeyDown={e => {
                  if (e.key === 'Escape') setQuery('');
                }} />
              {query && (
                <button type="button" aria-label={zh ? '清空搜索' : 'Clear search'}
                  onClick={() => { setQuery(''); search.current?.focus(); }}><X size={14} /></button>
              )}
            </div>
          </div>
        </div>
        <div className={styles.columns} aria-hidden="true">
          <span>{zh ? '时间' : 'Time'}</span><span>{zh ? '类别' : 'Type'}</span>
          <span>{zh ? '科研动态' : 'Research.log'}</span><span>{zh ? '链接' : 'Links'}</span>
        </div>
        <div ref={scrollArea} role="region" aria-label={zh ? '浏览动态' : 'Browse news'} tabIndex={0}
          className={styles.viewport} style={{ '--rows': Math.max(1, limit) } as CSSProperties}
          onMouseLeave={() => setPreview('')} onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) setPreview('');
          }}>
          <ol ref={list}>
            {matches.map(({ date, category: type, action, title: venue, text, links, filename }, index) => {
              const { labels, Icon } = categoryFor(type);
              const hint = 'less ' + type + '/' + filename;
              return (
                <li key={filename + index} className={styles.row} data-type={type}
                  data-active={preview === hint || undefined} onMouseEnter={() => setPreview(hint)}
                  onFocus={() => setPreview(hint)} onClick={() => setPreview(hint)}>
                  <time dateTime={date}>{month(date, zh)}</time>
                  <span className={styles.category}><Icon size={15} /><b>{labels[lang]}</b></span>
                  <div className={styles.event}>
                    {venue && <div><span>{actions[action]?.[lang] || action}</span><strong>{venue}</strong></div>}
                    <p>{text}</p>
                  </div>
                  {links.length > 0 && <div className={styles.links}>
                    {links.map(({ label, href }, i) => (
                      <a key={href + i} href={href} aria-label={label} title={label}
                        target="_blank" rel="noopener noreferrer">
                        {type === 'paper' ? <FileText size={15} /> : <ExternalLink size={15} />}
                        {links.length > 1 && <sup>{i + 1}</sup>}
                      </a>
                    ))}
                  </div>}
                </li>
              );
            })}
          </ol>
          {!matches.length && <div className={styles.empty}>
            <p>{zh ? '没有匹配的动态' : 'No matching updates'}</p>
            <button type="button" onClick={() => { setCategory(''); setQuery(''); search.current?.focus(); }}>
              {zh ? '清除筛选' : 'Clear filters'}
            </button>
          </div>}
        </div>
        <div className={styles.prompt}>
          <Prompt command={command} searching={!!needle && !preview} />
          <output aria-live="polite">{zh ? '共 ' + matches.length + ' 条' : matches.length + (matches.length === 1 ? ' entry' : ' entries')}</output>
          {scroll !== 'none' && <button type="button" onClick={pageThroughNews}
            aria-label={scroll === 'end' ? (zh ? '回到最新动态' : 'Back to latest news') : (zh ? '浏览更早的动态' : 'Show older news')}>
            <ChevronDown size={15} style={{ transform: scroll === 'end' ? 'rotate(180deg)' : undefined }} />
          </button>}
        </div>
      </div>
    </section>
  );
}
