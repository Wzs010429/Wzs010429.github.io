// Optional tags live in Markdown comments so existing untagged bullets still work.
const metadata = /[ \t]*<!--[ \t]*([a-z]+)[ \t]*\|[ \t]*([a-z]+)[ \t]*\|[ \t]*([^<>\r\n]+?)[ \t]*-->[ \t]*$/;

const categoryNames: Record<string, string> = { paper: '论文', award: '奖项', academic: '学业', travel: '访问', service: '服务', news: '动态' };

export function archiveMarkdown(source: string, locale: 'en' | 'zh') {
  return source.split('\n').map(line => {
    const category = line.match(metadata)?.[1];
    if (!category) return line;
    const label = locale === 'zh' ? categoryNames[category] ?? category : category;
    // Show the terminal's event type in the archive and keep the original inline links.
    return line.replace(metadata, '').replace(/^(-\s+\*\*\d{4}-\d{2}\*\*\s+)(?:(?:🎉|📍|🤗)\s*)?/u, '$1`' + label + '` ');
  }).join('\n');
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
