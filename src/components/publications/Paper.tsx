'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy, FileText, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { Publication } from '@/types/publication';
import { usePreferences } from '@/lib/preferences';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from './FormattedBibTeXText';
import s from './Papers.module.css';

function Citation({ citation }: { citation: string }) {
  const { common } = useMessages();
  const source = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState<'copied' | 'copyManually' | null>(null);
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 2600);
    return () => clearTimeout(timer);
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
    <div className={s.citation}>
      <div>
        <output>{status && common[status]}</output>
        <button type="button" onClick={copy} aria-label={common.copyToClipboard} title={common.copyToClipboard}>
          {status === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <pre ref={source}>{citation}</pre>
    </div>
  );
}

function Authors({ pub }: { pub: Publication }) {
  return (
    <p className={s.authors}>
      {pub.authors.map((author, index) => (
        <span key={index}>
          {index > 0 && ', '}
          <span className={author.isCoAuthor ? s.coauthor : undefined}>
            {author.isHighlighted ? <strong>{author.name}</strong> : author.name}
            {author.isCorresponding && <sup>†</sup>}
          </span>
        </span>
      ))}
    </p>
  );
}

function Figure({ pub }: { pub: Publication }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [magnified, setMagnified] = useState(false);
  const zh = usePreferences().locale === 'zh';
  const zoom = zh ? '放大图示' : 'Enlarge figure';
  const Zoom = magnified ? ZoomOut : ZoomIn;
  if (!pub.preview) return null;
  const src = '/papers/' + pub.preview;
  return (
    <>
      <button className={s.figure} type="button" aria-haspopup="dialog" aria-label={zoom + ' · ' + pub.title}
        onClick={() => dialog.current?.showModal()}>
        <Image src={src} alt={pub.title} fill sizes="(max-width: 760px) 90vw, 550px" />
        <span><Maximize2 size={14} />{zoom}</span>
      </button>
      <dialog ref={dialog} className={s.lightbox} aria-label={pub.title} onClose={() => setMagnified(false)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <button className={s.close} type="button" onClick={() => dialog.current?.close()} aria-label={zh ? '关闭' : 'Close'}>
            <X size={20} />
          </button>
          <button className={s.magnify} type="button" aria-pressed={magnified}
            onClick={() => setMagnified(!magnified)} aria-label={zh ? '查看细节' : 'Zoom in'}>
            <Zoom size={20} />
          </button>
          <div className={s.canvas} data-zoom={magnified}>
            <Image src={src} alt={pub.title} width={1600} height={900} />
          </div>
          <div className={s.caption}>
            <strong>{pub.title}</strong>
            {pub.figureSource && (
              <p>
                <a target="_blank" rel="noreferrer" href={pub.figureSource}>
                  {zh ? '原图' : 'Source'} · {pub.authors[0]?.name} et al. ({pub.year})
                </a>
                {pub.figureLicense && <> · <a target="_blank" rel="noreferrer" href={pub.figureLicense}>
                  {zh ? '出版版本许可' : 'Published version license'}
                  {pub.figureLicense.includes('creativecommons.org/licenses/by/4.0/') && ' (CC BY 4.0)'}
                </a></>}
              </p>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

function links(pub: Publication, zh: boolean) {
  const doi = pub.doi && 'https://doi.org/' + pub.doi;
  const url = pub.url || pub.pdfUrl;
  const asset = (file?: string) => file && (/^https?:/.test(file) ? file : '/papers/' + file);
  return [
    { href: url !== doi && url, text: url?.includes('arxiv.org/') ? 'arXiv' : zh ? '论文' : 'Paper' },
    { href: doi, text: 'DOI' },
    { href: pub.code, text: zh ? '代码' : 'Code' },
    { href: asset(pub.slides), text: zh ? '报告' : 'Slides' },
    { href: asset(pub.poster), text: zh ? '海报' : 'Poster' },
    { href: pub.video, text: zh ? '视频' : 'Video' },
  ].filter(item => item.href);
}

interface Props {
  pub: Publication;
  featured?: boolean;
  embedded?: boolean;
  open: boolean;
  toggle: () => void;
}

export default function Paper({ pub, featured, embedded, open, toggle }: Props) {
  const zh = usePreferences().locale === 'zh';
  const { publications: labels } = useMessages();
  const [showBib, setShowBib] = useState(false);
  const [showAbstract, setShowAbstract] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const href = pub.url || pub.pdfUrl || (pub.doi && 'https://doi.org/' + pub.doi);
  const catalog = !featured && !embedded;
  const first = pub.authors[0]?.isHighlighted;
  const status = pub.status === 'published' && pub.shortVenue !== 'arXiv';
  const Heading = embedded ? 'h4' : 'h3';
  const title = <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />;
  const id = 'paper-' + pub.id;
  const venue = (
    <div className={s.venue}>
      <em>{pub.shortVenue} {pub.year}</em>
      <span>{pub.shortVenue === 'arXiv' ? 'Preprint' : pub.type === 'journal' ? 'Journal' : 'Conference'}</span>
    </div>
  );

  return (
    <>
      <article className={featured ? s.card : s.row} data-paper={pub.id} data-open={open || undefined}>
        {featured && <Figure pub={pub} />}
        {catalog && (pub.preview ? <Figure pub={pub} /> : (
          <div className={s.folio}>
            <FileText size={36} strokeWidth={1.15} aria-hidden />
            {pub.shortVenue === 'arXiv' ? (zh ? '预印本' : 'Preprint')
              : pub.type === 'journal' ? (zh ? '期刊' : 'Journal') : (zh ? '会议论文' : 'Conference')}
          </div>
        ))}
        <div className={s.info}>
          {featured && venue}
          {catalog && (
            <div className={s.imprint}>
              <span>{pub.shortVenue} {pub.year}</span>
              {first && <span>{zh ? '第一作者' : 'First author'}</span>}
            </div>
          )}
          <Heading className={s.title}>
            {href ? <a href={href} target="_blank" rel="noreferrer">{title}</a> : title}
          </Heading>
          {!embedded && <Authors pub={pub} />}
          <div className={s.meta}>
            {embedded && venue}
            {!catalog && first && <span className={s.first}>{zh ? '第一作者' : 'First Author'}</span>}
            {status && <span className={s.status}>{zh ? '已发表' : 'Published'}</span>}
            <button type="button" className={s.more} aria-expanded={open} aria-controls={id}
              onClick={() => { setLoaded(true); toggle(); }}>
              {open ? (zh ? '收起' : 'Close') : (zh ? '详情' : 'Details')}
              <span className="sr-only"> {pub.title}</span><ChevronDown size={15} />
            </button>
          </div>
        </div>
      </article>
      <div className={s.reveal} id={id} data-open={open || undefined} inert={!open}>
        <div>
          {(loaded || open) && (
            <div className={s.details}>
              {embedded && pub.preview && <Figure pub={pub} />}
              <div className={s.detailText}>
                {embedded && <Authors pub={pub} />}
                <div className={s.actions}>
                  {links(pub, zh).map(({ href, text }) => href && (
                    <a key={text} href={href} target="_blank" rel="noreferrer">{text}<ArrowUpRight size={13} /></a>
                  ))}
                  {pub.abstract && (
                    <button type="button" onClick={() => setShowAbstract(!showAbstract)} aria-expanded={showAbstract}>
                      {labels.abstract}<ChevronDown size={14} />
                    </button>
                  )}
                  <button type="button" onClick={() => setShowBib(!showBib)} aria-expanded={showBib}>
                    <FileText size={13} />{labels.bibtex}
                  </button>
                </div>
                {showAbstract && (pub.abstract || pub.description) &&
                  <p className={s.abstract} id={'abstract-' + pub.id} lang="en">{pub.abstract || pub.description}</p>}
                {showBib && <Citation citation={pub.bibtex} />}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
