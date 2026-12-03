import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('Provide the existing static output directory');

const scripts = ['session.js', 'cursed-cursor.js'].map(name =>
  `<script defer src="/__membership/${name}"></script>`);
async function inject(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      await inject(file);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      const html = await readFile(file, 'utf8');
      const missing = scripts.filter(script => !html.includes(script));
      if (missing.length) {
        const insertionPoint = /<\/head\s*>/i.test(html) ? /<\/head\s*>/i : /<\/body\s*>/i;
        if (insertionPoint.test(html)) {
          await writeFile(file, html.replace(insertionPoint, missing.join('') + '$&'));
        } else if (file === join(root, 'index.html')) {
          throw new Error('Missing HTML insertion point: ' + file);
        }
      }
    }
  }
}
await inject(root);
const artDirectory = join(root, '__membership');
await mkdir(artDirectory, { recursive: true });
await Promise.all(['gojo.webp', 'gojo-mobile.webp', 'cursed-cursor.js'].map(name =>
  copyFile(new URL(name, import.meta.url), join(artDirectory, name))));
