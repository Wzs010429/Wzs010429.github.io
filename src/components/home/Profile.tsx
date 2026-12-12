'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { ArrowUpRight, Camera, Check, Copy, FileText, Github, GraduationCap, Linkedin, Mail, MapPin } from 'lucide-react';
import type { Bio } from '@/lib/content';
import { useMessages } from '@/lib/i18n/useMessages';
import { usePreferences } from '@/lib/preferences';
import ProfileIcon from './ProfileIcon';

// Custom ORCID icon component
const OrcidIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z" />
    </svg>
);

const BilibiliIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 1024 1024"
        aria-hidden="true"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            fill="currentColor"
            d="M306.005333 117.632 444.330667 256h135.296l138.368-138.325333a42.666667 42.666667 0 1 1 60.373333 60.373333L700.330667 256H789.333333A149.333333 149.333333 0 0 1 938.666667 405.333333v341.333334A149.333333 149.333333 0 0 1 789.333333 896H234.666667A149.333333 149.333333 0 0 1 85.333333 746.666667V405.333333A149.333333 149.333333 0 0 1 234.666667 256h88.96L245.632 177.962667a42.666667 42.666667 0 0 1 60.373333-60.330667zM789.333333 341.333333H234.666667A64 64 0 0 0 170.666667 405.333333v341.333334A64 64 0 0 0 234.666667 810.666667h554.666666A64 64 0 0 0 853.333333 746.666667V405.333333A64 64 0 0 0 789.333333 341.333333zM341.333333 469.333333a42.666667 42.666667 0 0 1 42.666667 42.666667v85.333333a42.666667 42.666667 0 1 1-85.333333 0v-85.333333a42.666667 42.666667 0 0 1 42.666666-42.666667zm341.333334 0a42.666667 42.666667 0 0 1 42.666666 42.666667v85.333333a42.666667 42.666667 0 1 1-85.333333 0v-85.333333a42.666667 42.666667 0 0 1 42.666667-42.666667z"
        />
    </svg>
);

type ProfileEntry = NonNullable<Bio['research']>[number];

export interface Snapshot {
  title: string;
  src: string;
  thumb?: string;
  href: string;
}

interface ProfileProps {
  author: Pick<Bio, 'name' | 'title' | 'institution' | 'avatar'>;
  alternateName?: string;
  social: Bio['social'];
  researchInterests?: string[];
  research?: ProfileEntry[];
  education?: ProfileEntry[];
  albums: Snapshot[];
}

function Facts({ title, entries }: { title: string; entries: ProfileEntry[] }) {
  if (!entries.length) return null;
  return (
    <section className="profile-facts">
      <h2>{title}</h2>
      {entries.map(entry => (
        <div key={entry.title} className="profile-fact">
          <ProfileIcon icon={entry.icon} />
          <div>
            <h3>{entry.title}</h3>
            {entry.detail && <p>{entry.detail}</p>}
          </div>
        </div>
      ))}
    </section>
  );
}

function Portrait({ author, albums, zh }: Pick<ProfileProps, 'author' | 'albums'> & { zh: boolean }) {
  const [index, setIndex] = useState(0);
  const photos: Snapshot[] = [{ src: author.avatar, title: author.name, href: '/post/gallery' }, ...albums];
  const photo = photos[index] || photos[0];
  const gallery = zh ? '相册' : 'Gallery';

  return (
    <figure className="portrait">
      <Link className="viewfinder" href={photo.href} aria-label={index ? photo.title : gallery}>
        <Image key={photo.src} src={photo.src} alt={photo.title} width={552} height={552} priority={index === 0} loading={index === 0 ? undefined : 'eager'} />
        {index > 0 && <span key={photo.src + '-title'} className="photo-caption">{photo.title}<ArrowUpRight size={16} /></span>}
      </Link>
      <figcaption className="filmstrip">
        {photos.map((item, i) => (
          <button key={item.src} className="film-frame" type="button" onClick={() => setIndex(i)}
            title={item.title} aria-pressed={index === i}
            aria-label={(zh ? '切换照片 ' : 'Show photo ') + (i + 1) + ' · ' + item.title}>
            <Image src={item.thumb || item.src} alt="" width={50} height={50} />
          </button>
        ))}
        <Link className="film-frame gallery-link" title={gallery} href="/post/gallery" aria-label={gallery}>
          <Camera size={20} />
        </Link>
      </figcaption>
    </figure>
  );
}

function Email({ email, zh }: { email: string; zh: boolean }) {
  const { profile } = useMessages();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Popover className="relative">
      <PopoverButton className="action-link email-link"><Mail size={17} />{profile.email}</PopoverButton>
      <PopoverPanel className="contact-popover">
        <a href={'mailto:' + email}>{email}</a>
        <div>
          <a href={'mailto:' + email}>{profile.sendEmail} <ArrowUpRight size={15} /></a>
          <button type="button" onClick={async () => {
            try {
              await navigator.clipboard.writeText(email);
              setCopied(true);
            } catch {
              window.prompt(zh ? '复制邮箱地址' : 'Copy email address', email);
            }
          }}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span role="status">{copied ? (zh ? '已复制' : 'Copied') : (zh ? '复制' : 'Copy')}</span>
          </button>
        </div>
      </PopoverPanel>
    </Popover>
  );
}

function Contact({ social, zh }: { social: Bio['social']; zh: boolean }) {
  const { profile } = useMessages();
  const links = [
    { name: 'Google Scholar', href: social.google_scholar, Icon: GraduationCap },
    { name: 'GitHub', href: social.github, Icon: Github },
    { name: 'ORCID', href: social.orcid, Icon: OrcidIcon },
    { name: 'LinkedIn', href: social.linkedin, Icon: Linkedin },
    { name: 'Bilibili', href: social.bilibili, Icon: BilibiliIcon },
  ];
  return (
    <div className="contact-row">
      <div className="contact-actions">
        {social.email && <Email email={social.email} zh={zh} />}
        <Link href="/cv" className="action-link"><FileText size={17} />{zh ? '简历' : 'CV'}</Link>
      </div>
      <div className="socials">
        {links.map(({ name, href, Icon }) => typeof href === 'string' && (
          <a key={name} title={name} aria-label={name} href={href} target="_blank" rel="noopener noreferrer">
            <Icon className="social-icon" />
          </a>
        ))}
        {social.location && (
          <Popover className="relative">
            <PopoverButton title={social.location} aria-label={profile.workAddress}><MapPin className="social-icon" /></PopoverButton>
            <PopoverPanel className="contact-popover location-popover">
              <strong>{social.location}</strong>
              {social.location_details?.map(line => <p key={line}>{line}</p>)}
              {social.location_url && <a href={social.location_url} target="_blank" rel="noopener noreferrer">{profile.googleMap} <ArrowUpRight size={14} /></a>}
            </PopoverPanel>
          </Popover>
        )}
      </div>
    </div>
  );
}

export default function Profile({ author, alternateName, social, researchInterests, research, education, albums }: ProfileProps) {
  const zh = usePreferences().locale === 'zh';
  return (
    <header className="profile">
      <div className="identity">
        <p className="prompt"><span>$</span>{zh ? '你好，我是' : 'Hi there, I’m'}</p>
        <h1><span>{author.name}</span>{alternateName && <small>{alternateName}</small>}</h1>
        <p className="prompt role-line">
          <span>$</span>
          <span>{author.title} <i>@</i> <strong>{author.institution}</strong><b aria-hidden="true" /></span>
        </p>
      </div>
      <Portrait author={author} albums={albums} zh={zh} />
      <div className="fact-columns">
        <Facts title={zh ? '研究方向' : 'Current Research'} entries={research || researchInterests?.map(title => ({ title })) || []} />
        <Facts title={zh ? '教育经历' : 'Education'} entries={education || []} />
      </div>
      <Contact social={social} zh={zh} />
    </header>
  );
}
