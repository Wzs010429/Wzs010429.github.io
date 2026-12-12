import type { Element } from 'hast';
import type { ReactNode } from 'react';
import styles from './ReviewMatrix.module.css';

const month = /^(January|February|March|April|May|June|July|August|September|October|November|December)$/;

// Only replace a complete list of plain "year: venue; venue (months)" records.
export default function reviewMatrix(node?: Element): ReactNode {
  if (node?.tagName !== 'ul') return null;

  const years = new Set<string>();
  const venues = new Map<string, Map<string, string[]>>();
  for (const item of node.children) {
    if (item.type === 'text' && !item.value.trim()) continue;
    if (item.type !== 'element' || item.tagName !== 'li' || item.children.length !== 1) return null;
    const text = item.children[0];
    if (text.type !== 'text') return null;

    const line = /^(\d{4})[:：]\s*(.+)$/.exec(text.value.trim());
    if (!line || years.has(line[1])) return null;
    const [, year, list] = line;
    years.add(year);

    for (const entry of list.split(/[;；]/)) {
      const match = /^([^():：]+?)(?:\s*\(([^()]+)\))?$/.exec(entry.trim());
      if (!match) return null;
      const name = match[1].trim();
      const months = match[2]?.split(',').map(value => value.trim()) ?? [];
      if (!/^\p{L}/u.test(name) || !months.every(value => month.test(value))) return null;

      const row = venues.get(name) ?? new Map<string, string[]>();
      if (row.has(year)) return null;
      row.set(year, months);
      venues.set(name, row);
    }
  }
  if (!years.size) return null;

  const columns = [...years];
  return (
    <div className={styles.matrix}>
      <table aria-label="Conference reviewing by year" style={{ minWidth: columns.length * 76 }}>
        <thead>
          <tr>
            <th scope="col">Conference</th>
            {columns.map(year => <th key={year} scope="col">{year}</th>)}
          </tr>
        </thead>
        <tbody>
          {[...venues].map(([name, row]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {columns.map(year => {
                const months = row.get(year);
                return (
                  <td key={year}>
                    {months && <>
                      <span className={styles.lamp} aria-hidden="true" />
                      <span className="sr-only">Reviewed{months.length > 0 && ' in ' + months.join(', ')}</span>
                      {months.length > 0 && (
                        <span className={styles.months} aria-hidden="true" title={months.join(', ')}>
                          {months.map(value => value.slice(0, 3)).join(' ')}
                        </span>
                      )}
                    </>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
