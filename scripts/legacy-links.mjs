import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';

// GitHub Pages serves static files. Keep only the bookmarks that predate the split.
for (const route of ['', 'note', 'note/CS33601', 'gallery', 'gallery/Singapore', 'gallery/acm-mm-2026']) {
  const target = route ? '/' + route + '/' : '/';
  if (!existsSync('out' + target + 'index.html')) continue;
  const dir = 'out/post' + target;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + 'index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Page moved</title>
<link rel="canonical" href="${target}">
<script>location.replace("${target}" + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
</head><body><a href="${target}">Continue to ${target}</a></body></html>`);

  // Direct photo links need the image bytes, not a redirect page.
  if (route.startsWith('gallery/')) {
    for (const file of readdirSync('out' + target)) {
      if (file.endsWith('.webp')) copyFileSync('out' + target + file, dir + file);
    }
  }
}
