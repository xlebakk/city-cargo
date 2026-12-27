// Run after npm run build. Exercise the production service worker without a network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync('dist/' + name);
const html = read('index.html').toString();
const manifest = JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.start_url, './');
assert.equal(manifest.scope, './');
assert.match(html, /rel="manifest" href=".\/manifest.webmanifest"/);
assert.match(html, /rel="apple-touch-icon".+city-180.png/);
for (const { src, sizes } of [...manifest.icons, { src: 'icons/city-180.png', sizes: '180x180' }]) {
  const png = read(src);
  assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), sizes);
}
const scope = 'https://example.test/city/';
const events = {};
const saved = new Map();
const old = 'city-cargo:' + scope + ':old';
const deleted = [];
const caches = {
  open: async () => ({
    async addAll(requests) {
      for (const { url } of requests) {
        assert.ok(url.startsWith(scope));
        saved.set(url, read(url.slice(scope.length) || 'index.html'));
      }
    },
  }),
  keys: async () => [old, 'other-app'],
  delete: async key => deleted.push(key),
  match: async req => saved.get(req.url || req),
};
const self = {
  registration: { scope }, clients: { claim() {} }, skipWaiting() {},
  addEventListener(type, listener) { events[type] = listener; },
};
runInNewContext(read('sw.js').toString(), {
  self, caches, URL, Request, fetch: async () => { throw new Error('offline'); },
});
for (const kind of ['install', 'activate']) {
  let done;
  events[kind]({ waitUntil(promise) { done = promise; } });
  await done;
}
assert.deepEqual(deleted, [old]);
function offline(path, options = {}) {
  let response;
  const request = { method: 'GET', headers: new Headers(), url: new URL(path, scope).href, ...options };
  events.fetch({ request, respondWith(promise) { response = promise; } });
  return response;
}
assert.equal((await offline('./?test', { mode: 'navigate' })).toString(), html);
for (const [, path] of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
  assert.ok((await offline(path))?.length, path);
}
assert.equal(offline('v1/orders'), undefined);
assert.equal(offline('api/receipts'), undefined);
assert.equal(offline('api/admin/receipts'), undefined);
assert.equal(offline('./', { method: 'POST' }), undefined);
assert.equal(offline('./', { mode: 'navigate', headers: new Headers({ authorization: 'test' }) }), undefined);
assert.equal(offline('https://other.example/'), undefined);
console.log('PWA OK — manifest, icons, offline navigation, static assets, cache isolation,', saved.size, 'files');
