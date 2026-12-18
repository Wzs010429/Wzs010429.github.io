'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/react';
import { Menu as Bars, Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '@/lib/preferences';
import { useMessages } from '@/lib/i18n/useMessages';
import styles from './Navigation.module.css';

interface NavigationProps {
  pages: { href: string; en: string; zh: string }[];
  siteTitle: string;
}

function ThemeSwitch() {
  const { theme, update } = usePreferences();
  const next = theme === 'dark' ? 'light' : 'dark';
  const label = useMessages().theme[next];
  const Icon = next === 'light' ? Sun : Moon;

  return (
    <button type="button" className={styles.control + ' ' + styles.theme} aria-label={label} title={label}
      onClick={event => update({ theme: next }, event.currentTarget)}>
      <Icon key={next} size={19} aria-hidden="true" />
    </button>
  );
}

function ReadingProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    function draw() {
      frame = 0;
      const range = root.scrollHeight - root.clientHeight;
      const fraction = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      if (bar.current) bar.current.style.transform = 'scaleX(' + fraction + ')';
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    // A paper expansion or route change can move the bottom without a scroll event.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return <span ref={bar} className={styles.progress} data-progress="" aria-hidden="true" />;
}

export default function Navigation({ siteTitle, pages }: NavigationProps) {
  const path = usePathname().replace(/\/$/, '') || '/';
  const { locale, update } = usePreferences();
  const zh = locale === 'zh';
  const nextLocale = zh ? 'en' : 'zh';
  const messages = useMessages();
  const links = [
    { href: '/', en: 'Home', zh: '首页' },
    { href: '/publications', en: 'Publications', zh: '论文' },
    ...pages,
    { href: '/note', en: 'Notes', zh: '笔记' },
    { href: '/gallery', en: 'Gallery', zh: '相册' },
  ].map(item => ({
    href: item.href,
    title: item[locale],
    active: path === item.href || (item.href === '/' ? path === '/about' : path.startsWith(item.href + '/')),
  }));

  return (
    <nav className={styles.header} aria-label={zh ? '主导航' : 'Main'}>
      <div className={'site-width ' + styles.inner}>
        <Link href="/" aria-label={siteTitle} className={styles.brand}>
          <span aria-hidden="true">&gt;_</span>ZW.
        </Link>
        <div className={styles.links}>
          {links.map(link => (
            <Link key={link.href} href={link.href} aria-current={link.active ? 'page' : undefined}>
              {link.title}
            </Link>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" role="switch" aria-checked={zh} className={styles.lang}
            aria-label={zh ? '切换到英文' : 'Switch to Chinese'} title={zh ? 'English' : '中文'}
            onClick={() => update({ locale: nextLocale })}>
            <span className={styles.thumb} aria-hidden="true" />
            <span lang="en" aria-hidden="true">EN</span>
            <span lang="zh" aria-hidden="true">中</span>
          </button>
          <ThemeSwitch />
          <Menu as="div" className={styles.mobile}>
            {({ open }) => (
              <>
                <MenuButton className={styles.control} aria-label={messages.navigation.openMainMenu}>
                  {open ? <X size={22} /> : <Bars size={22} />}
                </MenuButton>
                <MenuItems className={styles.options} modal={false}>
                  {links.map(link => (
                    <MenuItem key={link.href}>
                      <Link href={link.href} aria-current={link.active ? 'page' : undefined}>{link.title}</Link>
                    </MenuItem>
                  ))}
                </MenuItems>
              </>
            )}
          </Menu>
        </div>
      </div>
      <ReadingProgress />
    </nav>
  );
}
