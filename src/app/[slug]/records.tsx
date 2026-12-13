import { Children } from 'react';
import type { Components, Options } from 'react-markdown';
import type { Element, Nodes, Root } from 'hast';
import { Award, FileBadge, GraduationCap, Plane, SquareTerminal, Trophy } from 'lucide-react';
import Courses from './Courses';
import reviewMatrix from './ReviewMatrix';
import styles from './document.module.css';

// Index plain Markdown section headings. Formatted headings and code stay untouched.
export function sectionsFor(body: string) {
  const sections: { id: string; title: string; line: number }[] = [];
  let fence = '';
  body.split('\n').forEach((line, i) => {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (marker && !fence) fence = marker;
    else if (marker?.startsWith(fence) && line.trim() === marker) fence = '';
    if (fence) return;
    const title = /^##\s+([^*`#[\]<>]+)$/.exec(line)?.[1].trim();
    if (!title) return;
    const name = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    const id = 'section-' + name;
    if (name && !sections.some(item => item.id === id)) sections.push({ id, title, line: i + 1 });
  });
  return sections;
}

// Group each top-level ### with its content, keeping links, lists and inline formatting intact.
export function groupRecords(slug: string): NonNullable<Options['rehypePlugins']> {
  if (!['teaching', 'services', 'awards'].includes(slug)) return [];
  return [() => (tree: Root) => {
    const blocks: Root['children'] = [];
    let record: Element | undefined;
    let courses: Element | undefined;
    for (const child of tree.children) {
      if (child.type === 'element' && (child.tagName === 'h1' || child.tagName === 'h2')) {
        record = courses = undefined;
      }
      if (child.type === 'element' && child.tagName === 'h3') {
        if (slug === 'teaching' && !courses) {
          courses = { type: 'element', tagName: 'article', properties: {}, children: [] };
          blocks.push(courses);
        }
        record = { type: 'element', tagName: 'section', properties: {}, children: [] };
        (courses?.children ?? blocks).push(record);
      }
      if (record && child.type !== 'doctype') record.children.push(child);
      else blocks.push(child);
    }
    tree.children = blocks;
  }];
}

function plain(node?: Nodes): string {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  return 'children' in node ? node.children.map(plain).join('') : '';
}

function awardIcon(title: string) {
  if (/travel/i.test(title)) return Plane;
  if (/nominee/i.test(title)) return FileBadge;
  if (/^best/i.test(title)) return Trophy;
  if (/dissertation|scholarship/i.test(title)) return GraduationCap;
  return Award;
}

export function records(slug: string, sections: ReturnType<typeof sectionsFor>, locale: 'en' | 'zh' = 'en'): Components {
  return {
    article({ node, children }) {
      if (slug !== 'teaching') return <article>{children}</article>;
      const items = Children.toArray(children).map((content, i) => ({
        content, year: plain(node?.children[i]).match(/·\s*(\d{4})/)?.[1] ?? '',
      }));
      return <Courses items={items} />;
    },
    section({ node, children }) {
      if (slug === 'awards') {
        const Icon = awardIcon(plain(node?.children[0]));
        return (
          <section className={styles.award}>
            <span className={styles.seal}><Icon size={25} strokeWidth={1.6} aria-hidden /></span>
            <div>{children}</div>
          </section>
        );
      }
      if (slug === 'services') return <section className={styles.service}>{children}</section>;
      if (slug === 'teaching') return <section className={styles.course}>{children}</section>;
      return <section>{children}</section>;
    },
    ul({ node, children, className }) {
      const matrix = slug === 'services' && reviewMatrix(node, locale);
      return matrix || <ul className={className}>{children}</ul>;
    },
    h2({ children, node }) {
      const section = sections.find(item => item.line === node?.position?.start.line);
      return <h2 id={section?.id}>{children}</h2>;
    },
    h3({ children }) {
      if (slug === 'teaching' && typeof children === 'string') {
        const course = children.match(/^((?:\w+ )?[A-Z]+ \d{3,4}[A-Z]?)\s+(?:[-–—]\s+)?(.+)$/);
        if (course) return (
          <h3><span className={styles.code}><SquareTerminal size={16} aria-hidden />{course[1]}</span>{course[2]}</h3>
        );
      }
      return <h3>{children}</h3>;
    },
    p({ children, node }) {
      const [lead, rest] = Children.toArray(children);
      const first = node?.children[0];
      if (first?.type === 'element' && first.tagName === 'strong' && node?.children.length === 2 && typeof rest === 'string') {
        if (slug === 'cv') {
          const entry = rest.match(/^[,，]?\s*(.*?)(?:\s*[,，]\s*|\s+)(\d{4}(?:\.\d+)?\s*[-–—]\s*.+)$/);
          if (entry) return (
            <p className={styles.appointment}>
              {lead}<span className={styles.period}>{entry[2]}</span>
              <span className={styles.detail}>{entry[1]}</span>
            </p>
          );
        }
        const year = rest.match(/^\s*·\s*(\d{4}.*)$/);
        if (year && (slug === 'teaching' || slug === 'awards')) {
          return <p className={styles.role}>{lead}<span className={styles.period}>{year[1]}</span></p>;
        }
      }
      if (slug === 'teaching' && typeof children === 'string' && children.startsWith('Tags: ')) {
        return <p className={styles.tags}>{children.slice(6).split(/,\s*/).map(tag => <span key={tag}>{tag}</span>)}</p>;
      }
      return <p>{children}</p>;
    },
    li({ children, className }) {
      if ((slug === 'services' || slug === 'cv') && typeof children === 'string') {
        const line = children.match(/^([^:：]+)(?::\s+|：\s*)(.+)$/);
        if (line) return <li className={styles.field}><span>{line[1]}</span>{line[2]}</li>;
      }
      return <li className={className}>{children}</li>;
    },
  };
}
