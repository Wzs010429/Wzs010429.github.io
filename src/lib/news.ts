// Optional tags live in Markdown comments so existing untagged bullets still work.
const metadata = /[ \t]*<!--[ \t]*([a-z]+)[ \t]*\|[ \t]*([a-z]+)[ \t]*\|[ \t]*([^<>\r\n]+?)[ \t]*-->[ \t]*$/;

export function archiveMarkdown(source: string) {
  return source.split('\n').map(line => line.replace(metadata, '')).join('\n');
}

export type NewsItem = { date: string; content: string };

export function readEvent({ date, content }: NewsItem) {
  const [, category = 'news', action = '', title = ''] = content.match(metadata) || [];
  const links: { label: string; href: string }[] = [];
  const text = content.replace(metadata, '').replace(/^(?:🎉|📍|🤗)\s*/u, '')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
      if (/^(?:https?:\/\/|\/(?!\/))/.test(href)) links.push({ label, href });
      return label;
    });
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const filename = [date, slug, action].filter(Boolean).join('-') + '.md';
  return { date, category, action, title, text, links, filename };
}

export function newsItems(source: string): NewsItem[] {
  return Array.from(source.matchAll(/^[ \t]*-[ \t]+\*\*(.+?)\*\*[ \t]*(.*)$/gm),
    ([, date, content]) => ({ date: date.trim(), content: content.trim() }));
}
