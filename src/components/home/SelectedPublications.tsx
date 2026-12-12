'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, ChevronDown, FileText } from 'lucide-react';
import FormattedBibTeXText from '@/components/publications/FormattedBibTeXText';
import { useMessages } from '@/lib/i18n/useMessages';
import { usePreferences } from '@/lib/preferences';
import type { Publication } from '@/types/publication';
import styles from './SelectedPublications.module.css';

interface SelectedPublicationsProps {
  publications: Publication[];
}

function Subspace({ transform, color }: { transform: string; color: string }) {
  return (
    <g transform={transform} stroke={color}>
      <rect x="-45" y="-32" width="90" height="64" rx="3" fill={color} fillOpacity=".14" strokeWidth="1.4" />
      <path d="M-30 -32v64 M-15 -32v64 M15 -32v64 M30 -32v64 M-45 -16h90 M-45 16h90" opacity=".55" strokeWidth=".8" />
      <path d="M0 -32v64 M-45 0h90" />
      <path d="M0 0h55l-6 -3v6l6 -3" fill={color} strokeWidth="2" />
    </g>
  );
}

// Conceptual illustrations for papers without a supplied figure.
function SubspaceDiagram({ zh }: { zh: boolean }) {
  return (
    <svg className={styles.diagram} viewBox="0 0 340 170" role="img" aria-label={zh ? 'SDO 减少适配器的子空间重叠' : 'SDO reduces overlap between adapter subspaces'}>
      <Subspace transform="matrix(1 -.62 .52 .77 76 71)" color="#008c9c" />
      <Subspace transform="matrix(1 -.3 -.55 .86 76 71)" color="#7656cf" />
      <Subspace transform="matrix(1 -.62 .52 .77 264 71)" color="#008c9c" />
      <Subspace transform="matrix(.75 .75 -.88 .38 264 71)" color="#7656cf" />
      <path d="M148 74h44m-6 -6 6 6 -6 6" fill="none" stroke="#42536d" strokeWidth="1.6" strokeLinecap="round" />
      <g textAnchor="middle">
        <text x="170" y="64" fontFamily="var(--font-mono)">SDO</text>
        <text x="76" y="147">{zh ? '子空间重叠' : 'Overlapping subspaces'}</text>
        <text x="264" y="147">{zh ? '降低冲突' : 'Reduced interference'}</text>
      </g>
    </svg>
  );
}

function StoryDiagram({ zh }: { zh: boolean }) {
  const dimensions = zh
    ? ['时间', '空间', '人物', '事件与情节', '风格', '主题']
    : ['Time', 'Space', 'Character', 'Event & plot', 'Style', 'Theme'];
  return (
    <svg className={styles.diagram} viewBox="0 0 340 170" role="img" aria-label={dimensions.join(', ')}>
      <g transform="translate(170 85)">
        {['#008c9c', '#7656cf', '#c67729'].map((color, i) => (
          <g key={color} transform={`rotate(${60 * i})`} fill={color}>
            <ellipse rx="65" ry="25" fillOpacity=".12" stroke={color} strokeWidth="1.3" />
            <circle cx="-65" r="4" />
            <circle cx="65" r="4" />
          </g>
        ))}
        <circle r="20" fill="#fff" stroke="#415473" />
        <BookOpen x="-11" y="-11" size="22" color="#293f5c" strokeWidth="1.6" />
        <text x="-45" y="-52" textAnchor="end">{dimensions[0]}</text>
        <text x="45" y="-52">{dimensions[1]}</text>
        <text x="77" y="4">{dimensions[2]}</text>
        <text x="45" y="60">{dimensions[3]}</text>
        <text x="-45" y="60" textAnchor="end">{dimensions[4]}</text>
        <text x="-77" y="4" textAnchor="end">{dimensions[5]}</text>
      </g>
    </svg>
  );
}

function Preview({ pub, zh }: { pub: Publication; zh: boolean }) {
  if (pub.preview) {
    return (
      <Image
        src={`/papers/${pub.preview}`}
        alt={zh ? `${pub.title} 论文插图` : `Figure from ${pub.title}`}
        fill
        className={styles.image}
      />
    );
  }
  if (pub.id === 'wang2026sdo') return <SubspaceDiagram zh={zh} />;
  if (pub.id === 'lin2026narratology') return <StoryDiagram zh={zh} />;
  return <FileText size={50} strokeWidth={1.2} aria-hidden="true" />;
}

function Citation({ pub, zh }: { pub: Publication; zh: boolean }) {
  const { publications: labels } = useMessages();
  const venue = (pub.journal || pub.conference || pub.venue || pub.type)
    .replace(/^Proceedings of the \d+\w+ ACM International Conference on Multimedia$/, 'ACM MM')
    .replace(/^Proceedings of the \d+\w+ ACM International Conference on Multimedia in Asia$/, 'ACM MM Asia');
  const href = pub.url || pub.pdfUrl || (pub.doi && `https://doi.org/${pub.doi}`);
  const description = pub.abstract || pub.description;
  const paperTitle = <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />;

  return (
    <article data-paper={pub.id} className={styles.card}>
      <div className={styles.preview}>
        <Preview pub={pub} zh={zh} />
      </div>
      <p className={styles.venue}>{venue} · {pub.year}</p>
      <h3 className={styles.title}>
        {href ? <a href={href} target="_blank" rel="noopener noreferrer">{paperTitle}</a> : paperTitle}
      </h3>
      <p className={styles.authors}>
        {pub.authors.map((author, index) => (
          <span key={index}>
            {index > 0 && ', '}
            <span className={author.isCoAuthor ? styles.coauthor : undefined}>
              {author.isHighlighted ? <strong>{author.name}</strong> : author.name}
              {author.isCorresponding && <sup>†</sup>}
            </span>
          </span>
        ))}
      </p>
      <div className={styles.actions}>
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {labels.paper} <ArrowUpRight size={15} aria-hidden="true" />
            <span className="sr-only">{pub.title}</span>
          </a>
        )}
        {description && (
          <details>
            <summary>
              {labels.abstract} <ChevronDown size={15} aria-hidden="true" />
              <span className="sr-only">{pub.title}</span>
            </summary>
            <p lang="en">{description}</p>
          </details>
        )}
      </div>
    </article>
  );
}

export default function SelectedPublications({ publications }: SelectedPublicationsProps) {
  const messages = useMessages();
  const zh = usePreferences().locale === 'zh';

  return (
    <section className="home-section">
      <div className="home-heading">
        <h2>{messages.home.selectedPublications}</h2>
        <Link href="/publications">
          {messages.home.viewAll} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.grid}>
        {publications.map((pub) => <Citation key={pub.id} pub={pub} zh={zh} />)}
      </div>
    </section>
  );
}
