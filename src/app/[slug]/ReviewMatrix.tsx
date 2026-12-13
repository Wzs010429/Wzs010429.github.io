import type { Element } from 'hast';
import type { ReactNode } from 'react';
import styles from './ReviewMatrix.module.css';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const month = new RegExp('^(' + months.join('|') + ')$');

// Only replace a complete list of plain "year: venue; venue (months)" records.
export default function reviewMatrix(node?: Element, locale: 'en' | 'zh' = 'en'): ReactNode {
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
  const zh = locale === 'zh';
  const short = (value: string) => zh ? (months.indexOf(value) + 1) + '月' : value.slice(0, 3);
  return (
    <div className={styles.matrix}>
      <table aria-label={zh ? '各年份会议审稿' : 'Conference reviewing by year'} style={{ minWidth: columns.length * 76 }}>
        <thead>
          <tr>
            <th scope="col">{zh ? '会议' : 'Conference'}</th>
            {columns.map(year => <th key={year} scope="col">{year}</th>)}
          </tr>
        </thead>
        <tbody>
          {[...venues].map(([name, row]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {columns.map(year => {
                const done = row.get(year);
                return (
                  <td key={year}>
                    {done && <>
                      <span className={styles.lamp} aria-hidden="true" />
                      <span className="sr-only">
                        {zh ? '已审稿' + (done.length ? '（' + done.map(short).join('、') + '）' : '')
                          : 'Reviewed' + (done.length ? ' in ' + done.join(', ') : '')}
                      </span>
                      {done.length > 0 && (
                        <span className={styles.months} aria-hidden="true" title={done.map(zh ? short : String).join(zh ? '、' : ', ')}>
                          {done.map(short).join(' ')}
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
