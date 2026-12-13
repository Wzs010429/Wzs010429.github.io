import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronRight, Terminal } from 'lucide-react';
import { Localized } from '@/lib/preferences';
import Blueprint from './Blueprint';
import TabTitle from './TabTitle';
import styles from './PageShell.module.css';

type Label = string | { en: string; zh: string };

interface Props {
  path: string;
  title: Label;
  description?: Label;
  aside?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}

function label(text: Label) {
  return typeof text === 'string' ? text : <Localized {...text} />;
}

export default function PageShell({ path, title, description, aside, narrow, children }: Props) {
  const segments = path.split('/').filter(Boolean);
  return (
    <div className={styles.shell}>
      {typeof title !== 'string' && <TabTitle {...title} />}
      <div className={'site-width ' + styles.inner} data-narrow={narrow || undefined}>
        <header className={styles.head} data-detail={segments.length > 1 || undefined}>
          <div className={styles.path}>
            <Link href="/" aria-label="Home / 首页"><Terminal size={16} />wzs<span>@</span>auckland</Link>
            <ChevronRight size={14} />
            <span>~</span>
            {segments.map((item, i) => (
              <span key={i}>/{i < segments.length - 1
                ? <Link href={'/' + segments.slice(0, i + 1).join('/')}>{item}</Link>
                : <b>{item}</b>}</span>
            ))}
          </div>
          <h1>{label(title)}</h1>
          {description && <p>{label(description)}</p>}
          {aside && <div className={styles.aside}>{aside}</div>}
          <Blueprint page={segments[0]} />
        </header>
        {children}
      </div>
    </div>
  );
}
