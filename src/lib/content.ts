import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'smol-toml';
import { parseBibTeX } from './bibtexParser';

const directory = path.join(process.cwd(), 'content');
const translations = path.join(process.cwd(), 'content_zh');

export function hasTranslation(filename: string) {
  return fs.existsSync(path.join(translations, filename));
}

// Keep compatibility with the original notes' simple "key: value" headers.
function noteHeader(header: string) {
  const pairs = header.split('\n').map(line => line.match(/^([\w-]+):\s*["']?(.*?)["']?\s*$/));
  return Object.fromEntries(pairs.flatMap(match => match ? [[match[1], match[2]]] : []));
}

export function readMarkdown<T>(filename: string, locale: 'en' | 'zh' = 'en') {
  const folder = locale === 'zh' && hasTranslation(filename) ? translations : directory;
  const file = path.join(folder, filename);
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const marker = raw.split('\n', 1)[0];
  if (marker !== '+++' && marker !== '---') return { data: {} as T, content: raw };
  const end = raw.indexOf('\n' + marker, 3);
  if (end === -1) throw new Error('Unclosed front matter in ' + file);
  const header = raw.slice(3, end).trim();
  try {
    const data = marker === '+++' ? structuredClone(parse(header)) : noteHeader(header);
    return { data: data as T, content: raw.slice(end + 4).trimStart() };
  } catch (error) {
    throw new Error('Invalid front matter in ' + file, { cause: error });
  }
}

type Entry = { title: string; detail?: string; icon?: string };
export interface Bio {
  name: string;
  title: string;
  institution: string;
  role_lines?: string[];
  description: string;
  avatar: string;
  favicon: string;
  last_updated: string;
  selected_limit?: number;
  research?: Entry[];
  research_interests?: string[];
  education?: Entry[];
  hobbies?: string[];
  social: {
    email?: string; location?: string; location_url?: string; location_details?: string[];
    google_scholar?: string; orcid?: string; github?: string; linkedin?: string; bilibili?: string;
  };
}

export function readBios() {
  const en = readMarkdown<Bio>('bio.md');
  const zh = readMarkdown<Partial<Bio>>('bio.md', 'zh');
  const social = { ...en.data.social, ...zh.data.social };
  return { en, zh: { data: { ...en.data, ...zh.data, social }, content: zh.content } };
}

export function publications({ en, zh } = readBios()) {
  const bib = fs.readFileSync(path.join(directory, 'publications.bib'), 'utf8');
  return parseBibTeX(bib, [en.data.name, zh.data.name]);
}

export interface PageInfo {
  title?: string;
  description?: string;
  nav_order?: number;
  nav_zh?: string;
  action_links?: { href: string; label: string }[];
  // Chinese labels for a page that has no full translation in content_zh: headings and repeated
  // labels are swapped, the entries themselves stay in English.
  zh?: { title?: string; description?: string; terms?: Record<string, string> };
}

// Replace whole terms only, longest first, so "Guest Lectures" wins over "Guest Lecture".
export function applyTerms(text: string, terms: Record<string, string> = {}) {
  const keys = Object.keys(terms).sort((a, b) => b.length - a.length);
  if (!keys.length) return text;
  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp('(?<![\\p{L}\\p{N}])(?:' + keys.map(escape).join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
  return text.replace(pattern, match => terms[match]);
}

export function pageSlugs() {
  return fs.readdirSync(directory)
    .filter(name => /^[a-z0-9][a-z0-9-]*\.md$/.test(name) && name !== 'bio.md')
    .map(name => name.slice(0, -3));
}

export function menuPages() {
  return pageSlugs().flatMap(slug => {
    const { data } = readMarkdown<PageInfo>(slug + '.md');
    if (data.nav_order === undefined) return [];
    const en = data.title || slug;
    const zh = data.nav_zh || readMarkdown<PageInfo>(slug + '.md', 'zh').data.title || en;
    return [{ href: '/' + slug, en, zh, order: data.nav_order }];
  }).sort((a, b) => a.order - b.order);
}
