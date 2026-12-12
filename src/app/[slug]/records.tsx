import { Children } from 'react';
import type { Components } from 'react-markdown';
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

// Decorate only the record formats used by these pages. Leave other Markdown to the shared renderer.
export function records(slug: string, sections: ReturnType<typeof sectionsFor>): Components {
  return {
    h2({ children, node }) {
      const section = sections.find(item => item.line === node?.position?.start.line);
      return <h2 id={section?.id}>{children}</h2>;
    },
    h3({ children }) {
      if (slug === 'teaching' && typeof children === 'string') {
        const course = children.match(/^((?:\w+ )?[A-Z]+ \d{3,4}[A-Z]?)\s+(?:[-–—]\s+)?(.+)$/);
        if (course) return <h3><span className={styles.code}>{course[1]}</span>{course[2]}</h3>;
      }
      return <h3>{children}</h3>;
    },
    p({ children, node }) {
      const [lead, rest] = Children.toArray(children);
      const first = node?.children[0];
      if (first?.type === 'element' && first.tagName === 'strong' && node?.children.length === 2 && typeof rest === 'string') {
        if (slug === 'cv') {
          const entry = rest.match(/^,?\s*(.*?)\s*,?\s+(\d{4}(?:\.\d+)?\s*[-–—]\s*.+)$/);
          if (entry) return (
            <p className={styles.appointment}>
              {lead}<span className={styles.period}>{entry[2]}</span>
              <span className={styles.detail}>{entry[1]}</span>
            </p>
          );
        }
        const year = rest.match(/^\s*·\s*(\d{4}.*)$/);
        if (year && (slug === 'teaching' || slug === 'awards')) {
          return <p className={styles.role}><span className={styles.period}>{year[1]}</span>{lead}</p>;
        }
      }
      if (slug === 'teaching' && typeof children === 'string' && children.startsWith('Tags: ')) {
        return <p className={styles.tags}>{children}</p>;
      }
      return <p>{children}</p>;
    },
    li({ children, className }) {
      if ((slug === 'services' || slug === 'cv') && typeof children === 'string') {
        const line = children.match(/^([^:]+):\s+(.+)$/);
        if (line) return <li className={styles.field}><span>{line[1]}</span>{line[2]}</li>;
      }
      return <li className={className}>{children}</li>;
    },
  };
}
