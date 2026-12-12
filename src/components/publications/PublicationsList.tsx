'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { BookOpen, Calendar, Check, Copy, FileText, Funnel, Search, type LucideIcon } from 'lucide-react';
import { useMessages } from '@/lib/i18n/useMessages';
import type { Publication } from '@/types/publication';
import FormattedBibTeXText from './FormattedBibTeXText';

const action = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-600 hover:bg-accent hover:text-background aria-expanded:bg-accent aria-expanded:text-background transition-colors';
const reveal = 'motion-safe:starting:opacity-0 motion-safe:starting:translate-y-2 transition-all duration-200';
const panel = `mt-4 rounded-lg border border-neutral-200 bg-neutral-50 dark:bg-neutral-800 p-4 text-neutral-600 dark:text-neutral-500 ${reveal}`;

interface FilterProps {
  label: string;
  icon: LucideIcon;
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}

function Filter({ label, icon: Icon, options, selected, onSelect }: FilterProps) {
  const { common } = useMessages();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-neutral-700 dark:text-neutral-600">
        <Icon size={16} className="mr-1 inline" aria-hidden /> {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {['', ...options].map(option => (
          <button
            key={option}
            type="button"
            aria-pressed={selected === option}
            onClick={() => onSelect(option)}
            className="px-3 py-1 text-xs capitalize rounded-full transition-colors bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-200 aria-pressed:bg-accent aria-pressed:text-background"
          >
            {option ? option.replaceAll('-', ' ') : common.all}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function BibTeX({ citation }: { citation: string }) {
  const { common } = useMessages();
  const source = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState<'copied' | 'copyManually' | null>(null);

  useEffect(() => {
    if (!status) return;
    const timeout = setTimeout(() => setStatus(null), 3000);
    return () => clearTimeout(timeout);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setStatus('copied');
    } catch {
      if (source.current) window.getSelection()?.selectAllChildren(source.current);
      setStatus('copyManually');
    }
  }

  return (
    <div className={`relative ${panel}`}>
      <button
        type="button"
        title={common.copyToClipboard}
        aria-label={common.copyToClipboard}
        onClick={copy}
        className="absolute top-2 right-2 p-1.5 rounded-md bg-white dark:bg-neutral-900 text-neutral-600 hover:text-accent shadow-sm border border-neutral-200 transition-colors"
      >
        {status === 'copied' ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <p role="status" className="pr-8 text-xs text-accent empty:hidden mb-2">{status && common[status]}</p>
      <pre ref={source} className="pr-8 text-xs whitespace-pre-wrap font-mono wrap-anywhere">{citation}</pre>
    </div>
  );
}

function PaperLinks({ pub }: { pub: Publication }) {
  const { publications: labels } = useMessages();
  const doi = pub.doi && `https://doi.org/${pub.doi}`;
  const url = pub.url || pub.pdfUrl;
  const links = [
    { href: url !== doi && url, text: url?.includes('arxiv.org/') ? 'arXiv' : labels.paper },
    { href: doi, text: 'DOI' },
    { href: pub.code, text: labels.code },
  ];
  return links.map(({ href, text }) => href && (
    <a key={text} href={href} target="_blank" rel="noopener noreferrer" className={action}>{text}</a>
  ));
}

export default function PublicationsList({ publications }: { publications: Publication[] }) {
  const { publications: labels } = useMessages();
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  const [type, setType] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [open, setOpen] = useState({ abstract: '', bibtex: '' });

  const years = [...new Set(publications.map(pub => pub.year))].sort((a, b) => b - a).map(String);
  const types = [...new Set(publications.map(pub => pub.type))].sort();
  const search = query.trim().toLowerCase();
  const results = publications.filter(pub => {
    if (year && String(pub.year) !== year) return false;
    if (type && pub.type !== type) return false;
    return !search || [pub.title, pub.journal, pub.conference, ...pub.authors.map(author => author.name)]
      .some(value => value.toLowerCase().includes(search));
  });

  return (
    <div className={reveal}>
      <h1 className="text-4xl font-serif font-bold text-primary mb-4">{labels.title}</h1>
      <p className="text-lg text-neutral-600 dark:text-neutral-500 max-w-2xl mb-8">{labels.description}</p>
      <div role="search" className="mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <label className="relative grow">
            <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden />
            <input
              type="search"
              aria-label={labels.searchPlaceholder}
              placeholder={labels.searchPlaceholder}
              value={query}
              onChange={event => setQuery(event.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 focus:ring-2 focus:ring-accent"
            />
          </label>
          <button
            type="button"
            aria-expanded={showFilters}
            aria-controls="paper-filters"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border transition-colors bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 hover:border-accent hover:text-accent aria-expanded:bg-accent aria-expanded:text-background aria-expanded:border-accent"
          >
            <Funnel size={20} aria-hidden /> {labels.filters}
          </button>
        </div>
        <div id="paper-filters" hidden={!showFilters} className={`p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-200 dark:border-neutral-800 flex flex-wrap gap-6 ${reveal}`}>
          <Filter icon={Calendar} label={labels.year} options={years} selected={year} onSelect={setYear} />
          <Filter icon={BookOpen} label={labels.type} options={types} selected={type} onSelect={setType} />
        </div>
      </div>
      <div className="space-y-6">
        {!results.length && <p role="status" className="text-center py-12 text-neutral-500">{labels.noResults}</p>}
        {results.map(pub => (
          <article key={pub.id} data-paper={pub.id} className={`flex flex-col md:flex-row gap-6 bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-md ${reveal}`}>
            {pub.preview && (
              <div className="relative w-full md:w-48 shrink-0 self-start aspect-video md:aspect-[4/3] rounded-lg overflow-hidden bg-white">
                <Image src={`/papers/${pub.preview}`} alt={pub.title} fill className="object-contain" sizes="(max-width: 768px) 100vw, 192px" />
              </div>
            )}
            <div className="grow min-w-0">
              <h2 className="text-xl font-semibold text-primary mb-2 leading-tight">
                <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
              </h2>
              <p className="text-neutral-600 dark:text-neutral-500 mb-2">
                {pub.authors.map((author, index) => (
                  <span key={index}>
                    {index > 0 && ', '}
                    <span className={author.isCoAuthor ? 'underline underline-offset-4' : undefined}>
                      {author.isHighlighted ? <strong className="font-semibold text-accent">{author.name}</strong> : author.name}
                      {author.isCorresponding && <sup>†</sup>}
                    </span>
                  </span>
                ))}
              </p>
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-600 mb-3">
                {pub.journal || pub.conference || pub.venue} {pub.year}
              </p>
              {pub.description && <p className="text-sm text-neutral-600 dark:text-neutral-500 mb-4 line-clamp-3">{pub.description}</p>}
              <div className="flex flex-wrap gap-2">
                <PaperLinks pub={pub} />
                {(['abstract', 'bibtex'] as const).map(key => {
                  if (!pub[key]) return null;
                  const expanded = open[key] === pub.id;
                  const Icon = key === 'abstract' ? FileText : BookOpen;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={action}
                      aria-expanded={expanded}
                      aria-controls={expanded ? `${key}-${pub.id}` : undefined}
                      onClick={() => setOpen({ ...open, [key]: expanded ? '' : pub.id })}
                    >
                      <Icon size={12} aria-hidden /> {labels[key]}
                    </button>
                  );
                })}
              </div>
              {open.abstract === pub.id && (
                <p id={`abstract-${pub.id}`} className={`text-sm leading-relaxed ${panel}`}>{pub.abstract}</p>
              )}
              {open.bibtex === pub.id && <div id={`bibtex-${pub.id}`}><BibTeX citation={pub.bibtex} /></div>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
