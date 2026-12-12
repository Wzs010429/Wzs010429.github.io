'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/react';
import { Check, Languages, Menu as Bars, Monitor, Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '@/lib/preferences';
import { useMessages } from '@/lib/i18n/useMessages';
import styles from './Navigation.module.css';

interface NavigationProps {
  pages: { href: string; en: string; zh: string }[];
  siteTitle: string;
}

const themeIcons = { dark: Moon, light: Sun, system: Monitor };

function ThemeMenu() {
  const { theme: current, update } = usePreferences();
  const labels = useMessages().theme;
  const Icon = themeIcons[current];

  return (
    <Menu as="div" className={styles.menu}>
      <MenuButton aria-label={labels.currentTheme + ' · ' + labels[current]} className={styles.control}>
        <Icon size={19} />
      </MenuButton>
      <MenuItems modal={false} className={styles.options}>
        {(['light', 'dark', 'system'] as const).map(option => {
          const OptionIcon = themeIcons[option];
          return (
            <MenuItem key={option}>
              <button type="button" onClick={() => update({ theme: option })}>
                <OptionIcon size={16} /> {labels[option]}
                {current === option && <Check size={14} className="ml-auto text-accent" />}
              </button>
            </MenuItem>
          );
        })}
      </MenuItems>
    </Menu>
  );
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
    { href: '/post/note', en: 'Notes', zh: '笔记' },
    { href: '/post/gallery', en: 'Gallery', zh: '相册' },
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
          <button className={styles.control} type="button" lang={nextLocale} onClick={() => update({ locale: nextLocale })}>
            <Languages size={17} /> {zh ? 'English' : '中文'}
          </button>
          <ThemeMenu />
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
    </nav>
  );
}
