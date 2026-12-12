import type { Author, Publication } from '@/types/publication';
import { parseBibTeXInline } from './bibtexInline';

interface Entry {
  entryType: string;
  citationKey: string;
  entryTags: Record<string, string>;
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const bibtex: { toJSON(raw: string): Entry[] } = require('@orcid/bibtex-parse-js');

const types: Record<string, string> = {
  article: 'journal', inproceedings: 'conference', conference: 'conference',
  incollection: 'book-chapter', book: 'book', phdthesis: 'thesis', mastersthesis: 'thesis',
  techreport: 'technical-report', unpublished: 'preprint', misc: 'preprint',
};
const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const siteFields = new Set([
  'selected', 'preview', 'description', 'keywords', 'code', 'figuresource', 'figurelicense',
  'topic', 'shortvenue', 'status', 'slides', 'poster', 'video',
]);

function text(value?: string) {
  return parseBibTeXInline(value).plainText;
}

function normalize(name: string) {
  return name.toLowerCase().replace(/[\s.,'’`"()\-_/]/g, '');
}

function nameVariants(name: string) {
  const parts = text(name).split(/\s+/);
  const variants = [normalize(parts.join(''))];
  if (parts.length === 2) variants.push(normalize(parts.reverse().join('')));
  return variants.filter(Boolean);
}

function authors(raw: string, highlights: string[]): Author[] {
  return raw.split(/\s+and\s+/i).map(author => {
    const parts = author.replace(/[*#]/g, '').trim().split(/\s*,\s*/);
    const name = text(parts.length > 1 ? `${parts[1]} ${parts[0]}` : parts[0]);
    const normalized = normalize(name);
    return {
      name,
      isHighlighted: highlights.some(candidate => normalized.includes(candidate)),
      isCorresponding: author.includes('*'),
      isCoAuthor: author.includes('#'),
    };
  }).filter(author => author.name);
}

function citation({ entryType, citationKey, entryTags }: Entry) {
  const fields = Object.entries(entryTags)
    .filter(([key]) => !siteFields.has(key.toLowerCase()))
    .map(([key, value]) => {
      const content = key.toLowerCase() === 'author' ? value.replace(/[*#]/g, '') : value;
      return `  ${key} = {${content}}`;
    });
  return `@${entryType}{${citationKey},\n${fields.join(',\n')}\n}`;
}

export function parseBibTeX(raw: string, authorNames: string[]): Publication[] {
  const highlights = authorNames.flatMap(nameVariants);
  return bibtex.toJSON(raw)
    .filter(entry => entry.entryTags)
    .map((entry, index) => {
      const tags = entry.entryTags;
      const title = parseBibTeXInline(tags.title);
      const month = tags.month?.slice(0, 3).toLowerCase();
      return {
        id: entry.citationKey || tags.id || `paper-${index}`,
        title: title.plainText || 'Untitled',
        titleNodes: title.nodes,
        authors: authors(tags.author || '', highlights),
        type: types[entry.entryType.toLowerCase()] || 'journal',
        year: parseInt(tags.year, 10) || new Date().getFullYear(),
        month: parseInt(month, 10) || months.indexOf(month) + 1 || 1,
        journal: text(tags.journal),
        conference: text(tags.booktitle),
        venue: tags.venue,
        abstract: text(tags.abstract),
        description: text(tags.description || tags.note),
        selected: /^(true|yes)$/i.test(tags.selected),
        preview: tags.preview?.replace(/[{}]/g, ''),
        doi: tags.doi,
        url: tags.url,
        pdfUrl: tags.pdfUrl,
        code: tags.code,
        slides: tags.slides,
        poster: tags.poster,
        video: tags.video,
        figureSource: tags.figureSource,
        figureLicense: tags.figureLicense,
        topic: tags.topic || 'other',
        shortVenue: tags.shortVenue || text(tags.journal || tags.booktitle || tags.venue),
        status: tags.status,
        bibtex: citation(entry),
      };
    })
    .sort((a, b) => b.year - a.year || b.month - a.month);
}
