import { useEffect, useRef, useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle, Copy, Doc, Lock } from '../icons';
import { copyText } from '../components';
import { InstallApp } from '../InstallApp';
import mark from '../assets/mark-white.png';
import { type Credentials, type Customer, type History, type Receipt, request, message, OfficeError } from './client';
import { charge, money, parseGrams, RATE } from './price';
import Counter from './Counter';
import { Slip } from './Slip';
import './office.css';

const admin = location.pathname === '/admin';
const prefix = admin ? 'admin/' : '';
const signUp = new URLSearchParams(location.search).get('cabinet') === 'new';
type Page = 'issue' | 'history' | 'customers';

function Brand() {
  return <a href="/" aria-label="City Cargo" className="cc-brand">
    <img src={mark} alt="" />CITY<span>CARGO</span>
  </a>;
}

function AccessCard({ entry, done }: { entry: Credentials; done: () => void }) {
  const [copied, setCopied] = useState('');
  return (
    <section className="cc-card cc-access">
      <div className="cc-success"><CheckCircle /> Кабинет создан</div>
      <h2>{entry.name}</h2>
      <span>Код покупателя</span><strong>{entry.code}</strong>
      <span>Личный ключ для входа</span><code>{entry.key}</code>
      <p className="cc-help">Ключ показывается один раз. {admin
        ? 'Передайте его лично покупателю.' : 'Сохраните ключ в менеджере паролей. Для приёма товара сообщайте только код покупателя.'}</p>
      <button className="cc-secondary" onClick={async () => {
        const text = 'City Cargo\n' + location.origin + '/?cabinet\nКод покупателя ' + entry.code + '\nКлюч входа ' + entry.key;
        setCopied(await copyText(text) ? 'Данные скопированы' : 'Выделите и скопируйте код и ключ вручную.');
      }}><Copy /> Скопировать данные входа</button>
      {copied && <p role="status" className="cc-help">{copied}</p>}
      <button className="btn-primary" onClick={done}>{admin ? 'Оформить чек' : 'Я сохранил ключ'}</button>
    </section>
  );
}

function Auth({ newCustomer, success, expired }: {
  newCustomer?: boolean; success: (entry?: Credentials) => void; expired: () => void;
}) {
  const [create, setCreate] = useState(!!newCustomer || (!admin && signUp));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    setBusy(true); setError('');
    try {
      if (create) {
        const result = await request<Credentials>(admin ? 'admin/customers' : 'register', { name: form.get('name') });
        success(result);
      } else {
        await request(prefix + 'login', { code: form.get('code'), key: form.get('key') });
        success();
      }
    } catch (e) {
      if (newCustomer && e instanceof OfficeError && e.status === 401) expired();
      else setError(message(e));
    } finally { setBusy(false); }
  }

  return (
    <section className="cc-card cc-auth">
      <h1>{create ? 'Новый покупатель' : admin ? 'Вход для сотрудников' : 'Личный кабинет'}</h1>
      <p className="cc-help">{create ? 'Укажите имя, по которому сотрудник узнает покупателя. Код и ключ будут созданы автоматически.'
        : admin ? 'Введите ключ администратора City Cargo.' : 'Введите данные, выданные при создании кабинета.'}</p>
      <form key={String(create)} onSubmit={submit}>
        {create ? <label>Имя покупателя<input name="name" placeholder="Имя и фамилия" required maxLength={48} autoComplete={admin ? 'off' : 'name'} /></label> : <>
          {!admin && <label>Код покупателя<input name="code" autoComplete="username" required placeholder="CC1234567" autoCapitalize="characters" maxLength={14} /></label>}
          <label>Ключ входа<input name="key" type="password" autoComplete="current-password" required maxLength={100} placeholder="Личный ключ" /></label>
        </>}
        {error && <p className="cc-error" role="alert">{error}</p>}
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Подождите…' : create ? 'Создать кабинет' : <><Lock /> Войти</>}
        </button>
      </form>
      {!admin && <button className="cc-secondary" disabled={busy} onClick={() => { setError(''); setCreate(!create); }}>
        {create ? 'У меня уже есть кабинет' : 'Создать кабинет'}
      </button>}
      {!newCustomer && <a className="cc-return" href="/?home">На главную</a>}
    </section>
  );
}

function MemberCard({ owner }: { owner: Customer }) {
  const [copied, setCopied] = useState(false);
  const [weight, setWeight] = useState('');
  const grams = parseGrams(weight);
  return <>
    <div className="member cc-member">
      <div>
        <span className="member-label">Код покупателя</span>
        <div className="member-id"><b>{owner.code}</b>
          <button aria-label="Скопировать код" onClick={async () => setCopied(await copyText(owner.code))}>
            {copied ? <CheckCircle /> : <Copy />}
          </button>
        </div>
        <div className="cc-name">{owner.name}</div>
      </div>
      <QRCodeSVG value={owner.code} size={108} marginSize={4} fgColor="#10241a" title="QR-код покупателя" />
    </div>
    <details className="cc-calc">
      <summary>Рассчитать доставку <b>{RATE} с./кг</b></summary>
      <label>Вес, кг<input inputMode="decimal" placeholder="Например, 2,5" value={weight} onChange={e => setWeight(e.target.value)} /></label>
      <p aria-live="polite">{grams ? 'Стоимость доставки ' + money(charge(grams)) : 'Введите вес в килограммах.'}</p>
    </details>
  </>;
}

export default function Office() {
  const [page, setPage] = useState<Page>(admin ? 'issue' : 'history');
  const [active, setActive] = useState<boolean | null>(null);
  const [data, setData] = useState<History>();
  const [credentials, setCredentials] = useState<Credentials>();
  const [buyer, setBuyer] = useState<Customer>();
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [offsets, setOffsets] = useState<number[]>([]);
  const cursor = offsets[offsets.length - 1];
  const generation = useRef(0);
  const [notice, setNotice] = useState('');
  const lastId = useRef<number>();
  const [filter, setFilter] = useState('');

  function expired() {
    generation.current++;
    if (!admin) localStorage.removeItem('cc-cabinet');
    setActive(false); setData(undefined); setCredentials(undefined); setBuyer(undefined); setError('');
    setPage(admin ? 'issue' : 'history'); setOffsets([]); setRefreshing(false);
    lastId.current = undefined; setNotice(''); setFilter('');
  }
  async function refresh(before?: number) {
    const run = ++generation.current;
    setRefreshing(true);
    try {
      const history = await request<History>(prefix + 'receipts' + (before ? '?before=' + before : ''));
      if (generation.current !== run) return;
      if (!admin && !before) {
        const newest = history.receipts[0]?.id || 0;
        if (lastId.current !== undefined && newest > lastId.current) setNotice('Поступил новый чек');
        lastId.current = newest;
      }
      setActive(true); setError(''); setData(history);
      if (!admin) localStorage.setItem('cc-cabinet', '1');
    } catch (e) {
      if (generation.current !== run) return;
      if (e instanceof OfficeError && e.status === 401) expired();
      else setError(message(e));
    } finally { if (generation.current === run) setRefreshing(false); }
  }

  useEffect(() => {
    void refresh();
    return () => { generation.current++; };
  }, []);
  useEffect(() => {
    if (!active || credentials || page !== 'history') return;
    const resume = () => { if (!document.hidden) void refresh(cursor); };
    const timer = !cursor && !admin ? window.setInterval(resume, 20000) : undefined;
    window.addEventListener('online', resume);
    window.addEventListener('focus', resume);
    document.addEventListener('visibilitychange', resume);
    return () => {
      clearInterval(timer);
      window.removeEventListener('online', resume);
      window.removeEventListener('focus', resume);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [active, cursor, page, credentials]);

  async function logout() {
    try { await request(prefix + 'logout', {}); expired(); }
    catch (e) { if (e instanceof OfficeError && e.status === 401) expired(); else setError(message(e)); }
  }
  function changePage(next: Page) {
    setPage(next); setOffsets([]); setFilter(''); setError('');
    if (next === 'history') void refresh();
  }
  function sent(receipt: Receipt) {
    setBuyer(undefined);
    setData(prev => prev && ({ ...prev, receipts: [receipt, ...prev.receipts.filter(r => r.id !== receipt.id)] }));
  }

  const list = data?.receipts.filter(r => [r.name, r.customer, String(r.id), ...r.items]
    .some(field => field.toLowerCase().includes(filter.toLowerCase().trim()))) || [];

  return (
    <main className={'cc-office' + (!active ? ' cc-welcome' : '')}>
      <header className="cc-row">
        <Brand />
        {active && !credentials ? <button className="cc-exit" disabled={sending} onClick={logout}>Выйти</button> :
          <span>{admin ? 'Склад' : 'Покупатель'}</span>}
      </header>
      {error && <p className="cc-error" role="alert">{error} <button className="link" onClick={() => refresh(cursor)}>Повторить</button></p>}
      {active === null && !error && <div className="center-load" aria-label="Загрузка"><span className="spinner" /></div>}
      {active === false && <Auth expired={expired} success={entry => {
        if (!admin) {
          localStorage.setItem('cc-cabinet', '1');
          window.history.replaceState(null, '', '/?cabinet');
        }
        setActive(true); setCredentials(entry); if (!entry) void refresh();
      }} />}
      {credentials && <AccessCard entry={credentials} done={() => {
        if (admin) { setBuyer({ code: credentials.code, name: credentials.name }); changePage('issue'); }
        else void refresh();
        setCredentials(undefined);
      }} />}
      {active && <div hidden={!!credentials}>
        {admin ? <>
          <h1>Приём товаров</h1>
          <nav className="cc-tabs" aria-label="Разделы склада">
            {([['issue', 'Приём'], ['history', 'История'], ['customers', 'Покупатель']] as const).map(([id, title]) =>
              <button key={id} aria-pressed={page === id} disabled={sending} onClick={() => changePage(id)}>{title}</button>)}
          </nav>
          <div hidden={page !== 'issue'}>
            <Counter buyer={buyer} sent={sent} expired={expired} busyChanged={setSending} />
          </div>
          {page === 'customers' && <Auth newCustomer success={entry => setCredentials(entry)} expired={expired} />}
        </> : data?.owner && <MemberCard owner={data.owner} />}
        {page === 'history' && <section className="cc-history">
          <div className="cc-row">
            <h2>{admin ? 'Отправленные чеки' : 'Мои чеки'}</h2>
            <button className="link cc-reload" disabled={refreshing} onClick={() => {
              setNotice(''); setFilter(''); setOffsets([]); void refresh();
            }}>{refreshing ? 'Загрузка…' : 'Обновить'}</button>
          </div>
          {notice && <div className="cc-success" role="status"><CheckCircle /> {notice}</div>}
          {data && data.receipts.length > 0 && <input type="search" aria-label="Поиск на странице"
            placeholder={admin ? 'Имя, код или штрихкод на странице' : 'Номер или штрихкод на странице'}
            value={filter} onChange={e => setFilter(e.target.value)} />}
          {data && !list.length && <div className="cc-blank">
            <Doc /><h3>{filter ? 'Совпадений нет' : 'Чеков пока нет'}</h3>
            <p>{filter ? 'Измените запрос.' : admin ? 'Здесь появятся оформленные чеки.' : 'Покажите сотруднику код покупателя. После взвешивания чек появится здесь.'}</p>
          </div>}
          {list.map((r, i) => <Slip data={r} admin={admin} key={r.id} expanded={!admin && i === 0} />)}
          {data && (cursor || data.more) && <div className="cc-row">
            {cursor && <button className="cc-secondary" disabled={refreshing} onClick={() => {
              const previous = offsets.slice(0, -1); setOffsets(previous); setFilter(''); void refresh(previous[previous.length - 1]);
            }}>Новее</button>}
            {data.more && <button className="cc-secondary" disabled={refreshing} onClick={() => {
              const last = data.receipts[data.receipts.length - 1].id;
              setOffsets([...offsets, last]); setFilter(''); void refresh(last);
            }}>Старее</button>}
          </div>}
          {!admin && <InstallApp />}
        </section>}
      </div>}
    </main>
  );
}
