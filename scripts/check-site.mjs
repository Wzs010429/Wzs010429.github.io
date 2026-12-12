// Smoke-test the exported HTML, including paths that are case-sensitive on GitHub Pages.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { posix } from 'node:path';
import bibtex from '@orcid/bibtex-parse-js';
import { parse } from 'smol-toml';

const read = file => readFileSync(file, 'utf8');
const captures = (text, pattern) => Array.from(text.matchAll(pattern), match => match[1]);
const frontmatter = file => parse(read(file).match(/^\+\+\+\r?\n([\s\S]*?)\r?\n\+\+\+/)?.[1] || '');

assert(existsSync('out/index.html'), 'Run npm run build before npm run check');
const domain = read('public/CNAME').trim();
assert(domain && read('out/CNAME').trim() === domain, 'CNAME differs from public/CNAME');
const files = new Set(readdirSync('out', { recursive: true })
  .filter(file => statSync('out/' + file).isFile()).map(file => file.replaceAll('\\', '/')));
for (const file of ['.nojekyll', '404.html']) assert(files.has(file), 'Missing out/' + file);

const pages = new Map();
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  // Ignore the serialized React payload. Keep script tags to check their src.
  const html = read('out/' + file).replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>');
  const base = new URL('https://' + domain + '/' + file);
  const links = new Set();
  for (const [, attribute, value] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const url = new URL(value.replaceAll('&amp;', '&'), base);
    if (url.origin !== base.origin) continue;
    const path = decodeURIComponent(url.pathname).slice(1);
    assert(!path.startsWith('post/'), file + ' still points to an old URL: ' + value);
    const target = attribute === 'href' && !files.has(path) ? posix.join(path, 'index.html') : path;
    assert(files.has(target), file + ' links to missing ' + value);
    links.add(target);
  }
  pages.set(file, { html, links });
}

function page(route) {
  const file = route ? route + '/index.html' : 'index.html';
  assert(pages.has(file), 'Missing out/' + file);
  return pages.get(file);
}
page('about');
assert(page('post').links.has('index.html'), 'The old Posts landing page should lead home');
for (const file of readdirSync('content')) {
  if (/^[a-z0-9][a-z0-9-]*\.md$/.test(file) && file !== 'bio.md') page(file.slice(0, -3));
}
const home = page('').html;
const dates = captures(read('content/news.md'), /^\s*-\s+\*\*([^*]+)\*\*/gm);
assert.deepEqual(captures(home, /<time\b[^>]* datetime="([^"]+)"/gi), dates, 'Homepage news differs from news.md');
assert.deepEqual(captures(page('news').html, /<li\b[^>]*>\s*(?:<p>\s*)?<strong\b[^>]*>([^<]+)</g), dates, 'News archive differs from news.md');

let snapshots = 0;
for (const [folder, route] of [['notes', 'note'], ['gallery', 'gallery']]) {
  const index = page(route);
  assert(page('').links.has(route + '/index.html'), 'Homepage omits ' + route);
  assert(page('post/' + route).links.has(route + '/index.html'), 'Invalid legacy link for ' + route);
  for (const name of readdirSync('content/' + folder)) {
    if (name.startsWith('_') || !name.endsWith('.md')) continue;
    const slug = route + '/' + name.slice(0, -3);
    const detail = page(slug);
    assert(index.links.has(slug + '/index.html'), route + ' omits ' + name);
    assert(detail.links.has(route + '/index.html'), slug + ' omits the link back to ' + route);
    if (folder !== 'gallery') continue;
    const dir = 'public/' + slug;
    const images = existsSync(dir) ? readdirSync(dir).filter(f => /^[^.].*\.(jpe?g|png|webp|avif|gif)$/i.test(f)) : [];
    for (const image of images) {
      const webp = image.replace(/\.(jpe?g|png)$/i, '.webp');
      assert(detail.links.has(slug + '/' + (images.includes(webp) ? webp : image)), slug + ' omits ' + image);
    }
    const { cover, highlight } = frontmatter('content/gallery/' + name);
    snapshots += Number(Boolean(cover || images.length)) + Number(Boolean(highlight));
  }
}
const thumbs = captures(home, /<img\b[^>]* src="data:image\/webp;base64,([^"]*)"/g);
assert.equal(thumbs.length, Math.min(3, snapshots), 'Missing gallery thumbnails in the homepage filmstrip');
for (const thumb of thumbs) {
  const bytes = Buffer.from(thumb, 'base64');
  assert(bytes.toString('ascii', 8, 12) === 'WEBP' && bytes.readUInt32LE(4) + 8 === bytes.length, 'Invalid WebP thumbnail');
}

const papers = bibtex.toJSON(read('content/publications.bib')).filter(entry => entry.entryTags);
const keys = html => captures(html, / data-paper="([^"]+)"/g).map(id => id.replaceAll('&amp;', '&'));
assert.deepEqual(keys(page('publications').html).sort(), papers.map(p => p.citationKey).sort(), 'Paper list differs from publications.bib');
const selected = papers.filter(p => /^(true|yes)$/i.test(p.entryTags.selected)).map(p => p.citationKey);
const featured = keys(home);
const { selected_limit } = frontmatter('content/bio.md');
assert.equal(featured.length, Math.min(selected.length, selected_limit ?? 3), 'Unexpected number of featured papers');
assert(featured.every(id => selected.includes(id)), 'Unselected paper featured on the homepage');

console.log(`Checked ${pages.size} HTML pages, ${dates.length} updates, ${papers.length} publications and ${thumbs.length} thumbnails.`);
