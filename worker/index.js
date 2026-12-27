import { DurableObject } from 'cloudflare:workers';
import { charge, RATE, normalizeCode, validBarcode } from '../src/cargo/price.ts';

const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data, status = 200, extra = {}) => Response.json(data, { status, headers: { ...headers, ...extra } });
const fail = (message, status = 400) => json({ message }, status);
const encoded = text => new TextEncoder().encode(text);
const randomKey = () => crypto.randomUUID().replaceAll('-', '');
const hash = async key => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoded(key))),
  b => b.toString(16).padStart(2, '0')).join('');
const sameDigest = (a, b) => !!b && a.length === b.length && crypto.subtle.timingSafeEqual(encoded(a), encoded(b));
const cookieName = admin => admin ? '__Host-cc_staff' : '__Host-cc_member';
const cookie = (admin, value, seconds) => ({
  'Set-Cookie': cookieName(admin) + '=' + value + '; Secure; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + seconds,
});
const unauthorized = () => fail('Войдите в кабинет ещё раз.', 401);
const badLogin = () => fail('Проверьте код и ключ входа.', 401);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/admin/') return Response.redirect(url.origin + '/admin', 308);
    if (url.pathname === '/admin') return env.ASSETS.fetch(new URL('/', url));
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method !== 'GET' && request.method !== 'POST') return fail('Метод недоступен.', 405);
    const origin = request.headers.get('Origin');
    if ((origin && origin !== url.origin) || request.headers.get('X-City-Client') !== '1') {
      return fail('Запрос отклонён.', 403);
    }
    if (request.method === 'POST') {
      if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return fail('Ожидается JSON.', 415);
      if (Number(request.headers.get('Content-Length')) > 8192) return fail('Слишком много данных.', 413);
    }
    try {
      return await env.CARGO.getByName('city-cargo-v1').fetch(request);
    } catch {
      return fail('Сервис временно недоступен. Повторите попытку.', 503);
    }
  },
};

export class CargoOffice extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS members(
        code TEXT PRIMARY KEY, name TEXT NOT NULL, secret_hash TEXT NOT NULL, created INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions(
        digest TEXT PRIMARY KEY, owner TEXT NOT NULL, expires INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS expires_idx ON sessions(expires);
      CREATE TABLE IF NOT EXISTS receipts(
        id INTEGER PRIMARY KEY AUTOINCREMENT, request_id TEXT UNIQUE NOT NULL,
        customer TEXT NOT NULL REFERENCES members(code), items TEXT NOT NULL,
        grams INTEGER NOT NULL, rate INTEGER NOT NULL, total INTEGER NOT NULL, created INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS by_customer ON receipts(customer, id DESC);
      CREATE TABLE IF NOT EXISTS limits(id TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS until_idx ON limits(until);
    `);
  }

  one(query, ...params) { return this.sql.exec(query, ...params).toArray()[0]; }

  allowed(id, max, now) {
    this.sql.exec('DELETE FROM limits WHERE until <= ?', now);
    const result = this.one(`INSERT INTO limits VALUES (?, 1, ?)
      ON CONFLICT(id) DO UPDATE SET n=n+1 WHERE n < ? RETURNING n`, id, now + 600_000, max);
    return Boolean(result);
  }

  async start(owner, data) {
    const admin = owner === 'staff';
    const seconds = admin ? 12 * 3600 : 30 * 86400;
    const token = randomKey();
    const digest = await hash(token);
    const now = Date.now();
    this.sql.exec('DELETE FROM sessions WHERE expires <= ?', now);
    this.sql.exec('INSERT INTO sessions VALUES (?,?,?)', digest, owner, now + seconds * 1000);
    return json(data, 200, cookie(admin, token, seconds));
  }

  async newMember(name) {
    if (typeof name !== 'string' || !name.trim() || name.length > 48 || /[\x00-\x1f\x7f]/.test(name)) {
      return fail('Укажите имя длиной до 48 символов.');
    }
    const key = randomKey().slice(0, 24).toUpperCase();
    const digest = await hash(key);
    let code;
    do {
      const n = crypto.getRandomValues(new Uint32Array(1))[0];
      code = 'CC' + (1000000 + n % 9000000);
    } while (this.one('SELECT 1 FROM members WHERE code=?', code));
    this.sql.exec('INSERT INTO members VALUES(?,?,?,?)', code, name.trim(), digest, Date.now());
    return { name: name.trim(), code, key };
  }

  async fetch(request) {
    const url = new URL(request.url);
    const admin = url.pathname.startsWith('/api/admin/');
    const path = url.pathname.replace(/^\/api\/(admin\/)?/, '');
    const post = request.method === 'POST';
    let body = {};
    if (post) {
      // Check the stream as well, since some HTTP/2 clients omit Content-Length.
      try {
        const buffer = new Uint8Array(8192);
        let length = 0;
        for await (const bytes of request.body) {
          if (length + bytes.length > buffer.length) return fail('Слишком много данных.', 413);
          buffer.set(bytes, length);
          length += bytes.length;
        }
        body = JSON.parse(new TextDecoder().decode(buffer.subarray(0, length)));
      } catch { return fail('Проверьте формат запроса.'); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Проверьте данные.');
    }
    const now = Date.now();
    if (post && (path === 'login' || (!admin && path === 'register'))) {
      const ip = await hash(request.headers.get('CF-Connecting-IP') || 'local');
      if (!this.allowed(path + (admin ? 'staff' : 'member') + ip, path === 'login' ? 20 : 8, now)) {
        return fail('Много попыток. Попробуйте через 10 минут.', 429);
      }
      if (path === 'register') {
        const member = await this.newMember(body.name);
        return member instanceof Response ? member : this.start(member.code, member);
      }
      const key = typeof body.key === 'string' ? body.key.trim() : '';
      if (admin) {
        if (!sameDigest(await hash(key), this.env.ADMIN_KEY_SHA256)) return badLogin();
        return this.start('staff', { ok: true });
      }
      const code = normalizeCode(String(body.code));
      const digest = await hash(key.toUpperCase().replace(/[\s-]/g, ''));
      const member = this.one('SELECT * FROM members WHERE code=?', code);
      if (!member || !sameDigest(digest, member.secret_hash)) return badLogin();
      return this.start(code, { name: member.name, code });
    }

    const token = request.headers.get('Cookie')?.split(';').map(c => c.trim())
      .find(c => c.startsWith(cookieName(admin) + '='))?.split('=')[1];
    if (!token) return unauthorized();
    const digest = await hash(token);
    const session = this.one('SELECT owner FROM sessions WHERE digest=? AND expires>?', digest, now);
    if (!session || (session.owner === 'staff') !== admin) return unauthorized();
    if (post && path === 'logout') {
      this.sql.exec('DELETE FROM sessions WHERE digest=?', digest);
      return json({ ok: true }, 200, cookie(admin, '', 0));
    }
    if (admin && post && path === 'customers') {
      const member = await this.newMember(body.name);
      return member instanceof Response ? member : json(member, 201);
    }
    if (admin && post && path === 'lookup') {
      const member = this.one('SELECT name,code FROM members WHERE code=?', normalizeCode(String(body.code)));
      return member ? json(member) : fail('Покупатель не найден. Проверьте код.', 404);
    }
    if (admin && post && path === 'receipts') return this.issue(body, now);
    if (!post && path === 'receipts') {
      const cursor = Number(url.searchParams.get('before') || Number.MAX_SAFE_INTEGER);
      if (!Number.isSafeInteger(cursor) || cursor < 1) return fail('Неверный номер чека.');
      const rows = this.sql.exec(`SELECT r.id,r.customer,r.items,r.grams,r.rate,r.total,r.created,m.name
        FROM receipts r JOIN members m ON m.code=r.customer
        WHERE r.id < ? ${admin ? '' : 'AND r.customer=?'} ORDER BY r.id DESC LIMIT 31`,
        cursor, ...(admin ? [] : [session.owner])).toArray();
      const owner = admin ? null : this.one('SELECT code,name FROM members WHERE code=?', session.owner);
      return json({ owner, more: rows.length > 30, receipts: rows.slice(0, 30).map(receipt) });
    }
    return fail('Раздел не найден.', 404);
  }

  issue({ customer, items, grams, requestId }, now) {
    if (typeof requestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(requestId)) return fail('Неверный номер операции.');
    if (typeof customer !== 'string' || !/^CC\d{7}$/.test(customer)) return fail('Проверьте код покупателя.');
    if (!Array.isArray(items) || !items.length || items.length > 40 ||
      items.some(item => typeof item !== 'string' || item !== item.trim() || !validBarcode(item))) {
      return fail('Добавьте от 1 до 40 штрихкодов.');
    }
    if (!Number.isSafeInteger(grams) || grams < 1 || grams > 99999999) return fail('Проверьте вес груза.');
    const member = this.one('SELECT name FROM members WHERE code=?', customer);
    if (!member) return fail('Покупатель не найден.', 404);
    const list = JSON.stringify(items);
    // No await between the read and insert. A retry must return the original receipt.
    const prior = this.one('SELECT * FROM receipts WHERE request_id=?', requestId);
    if (prior && (prior.customer !== customer || prior.items !== list || prior.grams !== grams)) {
      return fail('Этот чек уже отправлен. Проверьте историю.', 409);
    }
    const row = prior || this.one(`INSERT INTO receipts(request_id,customer,items,grams,rate,total,created)
      VALUES (?,?,?,?,?,?,?) RETURNING *`, requestId, customer, list, grams, RATE, charge(grams), now);
    return json(receipt({ ...row, name: member.name }), prior ? 200 : 201);
  }
}
function receipt({ id, name, customer, items, grams, rate, total, created }) {
  return { id, name, customer, items: JSON.parse(items), grams, rate, total, created };
}
