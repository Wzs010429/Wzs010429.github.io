import { existsSync } from 'node:fs';
import { readdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const quality = Number(process.env.WEBP_QUALITY ?? 86);
const roots = ['public/post/notes', 'public/post/gallery'];

async function convert(source) {
  const pdf = /\.pdf$/i.test(source);
  const target = source.slice(0, -path.extname(source).length) + '.webp';
  const current = existsSync(target) && (await stat(target)).mtimeMs >= (await stat(source)).mtimeMs;
  if (!current) {
    const temporary = target + '.' + process.pid + '.tmp';
    try {
      const image = pdf ? sharp(source, { density: 180, pages: 1 }) : sharp(source).rotate();
      await image.webp({ quality }).toFile(temporary);
      await rename(temporary, target);
      console.log(source, '→', target);
    } finally {
      await rm(temporary, { force: true });
    }
  }
  // Never discard the author's source files on a normal local build.
  if (pdf ? process.env.DELETE_PDF_ORIGINALS === '1' : process.env.KEEP_ORIGINALS === '0') {
    await rm(source);
  }
}

for (const root of roots) {
  if (!existsSync(root)) continue;
  const files = await readdir(root, { recursive: true, withFileTypes: true });
  for (const file of files) {
    if (file.isFile() && /\.(jpe?g|png|pdf)$/i.test(file.name)) {
      await convert(path.join(file.parentPath, file.name));
    }
  }
}
