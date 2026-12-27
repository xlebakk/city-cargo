import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Only static app files belong in this cache. Vite gives assets new names on change.
const files = [
  'index.html', 'manifest.webmanifest',
  ...readdirSync('dist/icons').map(name => 'icons/' + name),
  ...readdirSync('dist/assets')
    .filter(name => /\.(css|js|png|jpg|svg|webp|woff2)$/.test(name))
    .map(name => 'assets/' + name),
].sort();
const worker = readFileSync('scripts/sw.js', 'utf8');
const hash = createHash('sha256').update(worker);
for (const file of files) hash.update(file).update(readFileSync('dist/' + file));
const urls = files.map(file => file === 'index.html' ? './' : './' + file);
writeFileSync('dist/sw.js', worker
  .replace('__REVISION__', hash.digest('hex').slice(0, 16))
  .replace('__STATIC_URLS__', JSON.stringify(urls)));
