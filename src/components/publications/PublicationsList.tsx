'use client';

import { useState } from 'react';
import { AudioLines, Images, Layers, ListFilter, Search, Workflow, X } from 'lucide-react';
import type { Publication } from '@/types/publication';
import { usePreferences } from '@/lib/preferences';
import { useMessages } from '@/lib/i18n/useMessages';
import Paper from './Paper';
import s from './Papers.module.css';

const topics: Record<string, [string, string]> = {
  vision: ['Image generation', '图像生成'],
  agents: ['Agents & reasoning', '智能体与推理'],
  language: ['Language & speech', '语言与语音'],
  other: ['Other research', '其他研究'],
};

const topicIcons: Record<string, typeof Layers> = { vision: Images, agents: Workflow, language: AudioLines };
const chineseTypes: Record<string, string> = { journal: '期刊', conference: '会议', preprint: '预印本' };

function Filter({ label, options, value, select }: {
  label: string; options: string[]; value: string; select: (value: string) => void;
}) {
  const { common } = useMessages();
  const zh = usePreferences().locale === 'zh';
  return (
    <fieldset>
      <legend>{label}</legend>
      {['', ...options].map(option => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => select(option)}>
          {option ? (zh && chineseTypes[option]) || option.replaceAll('-', ' ') : common.all}
        </button>
      ))}
    </fieldset>
  );
}

export default function PublicationsList({ publications, embedded }: { publications: Publication[]; embedded?: boolean }) {
  const { publications: labels } = useMessages();
  const zh = usePreferences().locale === 'zh';
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  const [type, setType] = useState('');
  const [topic, setTopic] = useState('');
  const [filters, setFilters] = useState(false);
  const [expanded, setExpanded] = useState('');

  const years = [...new Set(publications.map(p => p.year))].sort((a, b) => b - a).map(String);
  const types = [...new Set(publications.map(p => p.type))].sort();
  const search = query.trim().toLowerCase();
  const results = publications.filter(p => {
    if (year && String(p.year) !== year) return false;
    if (type && p.type !== type) return false;
    return !search || [p.title, p.journal, p.conference, p.shortVenue, p.doi || '', String(p.year), ...p.authors.map(author => author.name)]
      .some(value => value.toLowerCase().includes(search));
  });
  const keys = [...new Set(publications.map(p => p.topic))];
  const groups = keys.map(key => ({
    key, Icon: topicIcons[key] || Layers, name: topics[key]?.[zh ? 1 : 0] || key, papers: results.filter(pub => pub.topic === key),
  }));
  const visible = groups.filter(g => (!topic || g.key === topic) && g.papers.length);
  const reset = () => { setQuery(''); setType(''); setYear(''); setTopic(''); };
  const count = visible.reduce((sum, group) => sum + group.papers.length, 0);
  const clear = (
    <button type="button" onClick={reset}><X size={14} /> {zh ? '清除筛选' : 'Clear filters'}</button>
  );
  const Heading = embedded ? 'h3' : 'h2';

  return (
    <div className={embedded ? s.list : `${s.list} ${s.catalog}`}>
      {!embedded && (
        <div className={s.tools}>
          <div role="search" className={s.search}>
            <label>
              <Search size={17} />
              <input type="search" placeholder={zh ? '搜索标题、作者、会议、期刊或 DOI' : 'Search by title, author, venue or DOI'} aria-label={labels.searchPlaceholder}
                value={query} onChange={e => setQuery(e.target.value)} />
            </label>
            <button type="button" onClick={() => setFilters(!filters)} aria-expanded={filters} aria-controls="paper-filters">
              <ListFilter size={16} /> {labels.filters}
              {(year || type) && <b>{[year, type].filter(Boolean).length}</b>}
            </button>
          </div>
          <div id="paper-filters" className={s.filters} hidden={!filters}>
            <Filter label={labels.year} options={years} value={year} select={setYear} />
            <Filter label={labels.type} options={types} value={type} select={setType} />
          </div>
        </div>
      )}
      <div className={s.topics}>
        <button type="button" aria-pressed={!topic} onClick={() => setTopic('')}>
          {zh ? '全部方向' : 'All themes'} <small>{results.length}</small>
        </button>
        {groups.map(g => (
          <button key={g.key} type="button" data-topic={g.key} aria-pressed={topic === g.key} onClick={() => setTopic(g.key)}>
            {g.name} <small>{g.papers.length}</small>
          </button>
        ))}
      </div>
      {!embedded && count > 0 && (query || type || year || topic) && (
        <div className={s.matches}>
          <output>{zh ? `找到 ${count} 篇论文` : `${count} ${count === 1 ? 'paper' : 'papers'} found`}</output>
          {clear}
        </div>
      )}
      {!visible.length && (
        <div className={s.empty} role="status">
          <p>{labels.noResults}</p>
          {clear}
        </div>
      )}
      {visible.map(group => (
        <section className={s.group} key={group.key} data-topic={group.key}>
          <header>
            <Heading>{!embedded && <group.Icon size={19} aria-hidden />}{group.name}</Heading>
            <span className={s.count}>{group.papers.length} {zh ? '篇论文' : !embedded && group.papers.length === 1 ? 'paper' : 'papers'}</span>
          </header>
          <div className={s.entries}>
            {group.papers.map(pub => (
              <Paper key={pub.id} pub={pub} embedded={embedded} open={expanded === pub.id}
                toggle={() => setExpanded(expanded === pub.id ? '' : pub.id)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
