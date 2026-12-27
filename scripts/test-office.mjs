import assert from 'node:assert/strict';
const root = 'http://127.0.0.1:8787';
const key = process.env.CITY_LOCAL_TEST_KEY;
assert(key, 'Set CITY_LOCAL_TEST_KEY to the local test key.');
async function call(route, cookie = '', data, status = 200) {
  const response = await fetch(root + '/api/' + route, {
    headers: { 'X-City-Client': '1', 'Content-Type': 'application/json', Origin: root, Cookie: cookie },
    method: data ? 'POST' : 'GET', body: data ? JSON.stringify(data) : undefined,
  });
  assert.equal(response.status, status, route + ' returned ' + response.status);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const header = response.headers.get('set-cookie');
  if (header) assert.match(header, /HttpOnly/);
  return { value: await response.json(), session: header?.split(';')[0] };
}
const staff = 'admin/';
await call(staff + 'receipts', '', null, 401);
const { session: admin } = await call(staff + 'login', '', { key });
const a = await call('register', '', { name: 'Тест А' });
const b = await call(staff + 'customers', admin, { name: 'Тест Б' }, 201);
const bSession = (await call('login', '', b.value)).session;
const { code, name } = a.value;
assert.notEqual(code, b.value.code);
assert.deepEqual((await call(staff + 'lookup', admin, { code })).value, { code, name });
await call(staff + 'lookup', admin, { code: 'CC0000000' }, 404);
const data = { customer: code, items: ['ABC-000012', '0000999'], grams: 2500, total: 0, requestId: crypto.randomUUID() };
await call(staff + 'receipts', a.session, data, 401);
await call(staff + 'receipts', admin, { ...data, grams: -1 }, 400);
await call(staff + 'receipts', admin, { ...data, customer: 'CC0000000' }, 404);
const first = (await call(staff + 'receipts', admin, data, 201)).value;
assert.equal(first.total, 7500);
assert.equal(first.rate, 30);
assert.deepEqual(first.items, data.items);
assert.deepEqual(first, (await call(staff + 'receipts', admin, data)).value);
await call(staff + 'receipts', admin, { ...data, grams: 1000 }, 409);
assert.deepEqual((await call('receipts', a.session)).value.receipts, [first]);
assert.deepEqual((await call('receipts?customer=' + code, bSession)).value.receipts, []);
await call('logout', a.session, {});
await call('receipts', a.session, null, 401);
assert.deepEqual((await call('receipts', (await call('login', '', a.value)).session)).value.receipts, [first]);
await call('admin/logout', admin, {});
await call('admin/receipts', admin, null, 401);
console.log('OK: creation, role separation, customer lookup, fixed rate, idempotency, owner-only receipts, logout and sign-in.');
