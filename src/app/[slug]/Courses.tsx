'use client';

import { useState, type ReactNode } from 'react';
import { usePreferences } from '@/lib/preferences';
import styles from './document.module.css';

type Course = { year: string; content: ReactNode };

export default function Courses({ items }: { items: Course[] }) {
  const [year, setYear] = useState('');
  const zh = usePreferences().locale === 'zh';
  const years = [...new Set(items.map(item => item.year).filter(Boolean))].sort().reverse();
  const visible = year ? items.filter(item => item.year === year) : items;

  return (
    <>
      {years.length > 1 && (
        <div className={styles.years} role="group" aria-label={zh ? '按年份筛选课程' : 'Filter courses by year'}>
          {['', ...years].map(value => (
            <button key={value} type="button" aria-pressed={value === year} onClick={() => setYear(value)}>
              {value || (zh ? '全部' : 'All years')}
            </button>
          ))}
          <output>{visible.length} / {items.length}</output>
        </div>
      )}
      <div key={year} className={styles.courses}>
        {visible.map(item => item.content)}
      </div>
    </>
  );
}
