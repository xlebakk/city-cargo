import { useEffect, useRef, useState } from 'react';
import { CheckCircle, Plus, QR, Tag, XCircle } from '../icons';
import { type Customer, type Receipt, request, message, OfficeError } from './client';
import { parseGrams, charge, money, kg, normalizeCode, RATE, validBarcode } from './price';
import Scanner from './Scanner';
import { Slip } from './Slip';

type Props = {
  buyer?: Customer; sent: (receipt: Receipt) => void; expired: () => void; busyChanged: (busy: boolean) => void;
};

export default function Counter({ buyer, sent, expired, busyChanged }: Props) {
  const [scan, setScan] = useState<'item' | 'client' | null>(null);
  const [items, setItems] = useState<string[]>([]);
  const [pending, setPending] = useState('');
  const [input, setInput] = useState(buyer?.code || '');
  const [member, setMember] = useState<Customer | null>(buyer || null);
  const [search, setSearch] = useState('');
  const [retry, setRetry] = useState(0);
  const [weight, setWeight] = useState('');
  const [result, setResult] = useState<Receipt>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [itemError, setItemError] = useState('');
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const code = normalizeCode(input);
  const grams = parseGrams(weight);
  const barcode = useRef<HTMLInputElement>(null);
  const target = member?.code === code ? member : null;

  useEffect(() => {
    if (buyer) { if (result) { setResult(undefined); setPending(''); setItems([]); setWeight(''); setRequestId(crypto.randomUUID()); } setInput(buyer.code); setMember(buyer); setSearch(''); }
  }, [buyer]);

  useEffect(() => {
    if (!/^CC\d{7}$/.test(code) || target) return;
    let valid = true;
    setSearch('Проверяем код…');
    const timer = window.setTimeout(async () => {
      try {
        const found = await request<Customer>('admin/lookup', { code });
        if (valid) { setMember(found); setSearch(''); }
      } catch (e) {
        if (!valid) return;
        if (e instanceof OfficeError && e.status === 401) expired();
        else setSearch(message(e));
      }
    }, 280);
    return () => { valid = false; clearTimeout(timer); };
  }, [code, retry, target]);

  function changeCode(value: string) {
    setInput(value); setMember(null); setError(''); setSearch('');
  }
  function add(value: string) {
    const item = value.trim();
    if (!validBarcode(item)) { setItemError('Проверьте штрихкод. Допустимо до 96 знаков.'); return; }
    if (items.length >= 40) { setItemError('В одном чеке может быть до 40 товаров.'); return; }
    setItems(list => [...list, item]); setPending(''); setItemError(''); setError('');
  }

  async function submit() {
    if (busy || !target || !grams) return;
    const list = pending.trim() ? [...items, pending.trim()] : items;
    if (!list.length || list.length > 40 || list.some(x => !validBarcode(x))) {
      setItemError('Проверьте список штрихкодов.'); return;
    }
    setBusy(true); busyChanged(true); setError('');
    try {
      const receipt = await request<Receipt>('admin/receipts', { requestId, customer: target.code, grams, items: list });
      setResult(receipt); sent(receipt);
      window.scrollTo(0, 0);
    } catch (e) {
      if (e instanceof OfficeError && e.status === 401) expired();
      else setError(message(e));
    } finally { setBusy(false); busyChanged(false); }
  }

  if (result) return (
    <div className="cc-history">
      <div className="cc-success" role="status"><CheckCircle /> Чек отправлен в кабинет</div>
      <Slip data={result} admin expanded />
      <button className="btn-primary" onClick={() => {
        setResult(undefined); setItems([]); setWeight(''); setPending(''); changeCode('');
        setRequestId(crypto.randomUUID());
      }}><Plus /> Новый чек</button>
    </div>
  );

  return (
    <>
      <fieldset className="cc-counter" disabled={busy}>
        <section className="cc-card">
          <div className="cc-row">
            <h2>Товары</h2>
            <span className="cc-count">{items.length + Number(!!pending.trim())} шт.</span>
          </div>
          <button className="cc-scan" onClick={() => setScan('item')} disabled={!!pending.trim() || items.length >= 40}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M2 8V3h5m10 0h5v5M2 16v5h5m10 0h5v-5M6 7v10m3-10v10m4-10v10m2-10v10m3-10v10" />
            </svg>
            Сканировать штрихкод
          </button>
          <div className="cc-entry">
            <input aria-label="Штрихкод товара" placeholder="Введите штрихкод" autoComplete="off"
              value={pending} maxLength={96} ref={barcode} spellCheck={false} autoCapitalize="none"
              onChange={e => { setPending(e.target.value); setItemError(''); }}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(pending); } }} />
            <button className="cc-icon" disabled={!pending.trim()} aria-label="Добавить товар" onClick={() => {
              add(pending); barcode.current?.focus();
            }}><Plus /></button>
          </div>
          {itemError && <p className="cc-error" role="alert">{itemError}</p>}
          {items.map((item, i) => (
            <div className="cc-line" key={i}>
              <Tag /><span>{item}</span>
              <button aria-label={'Убрать товар ' + (i + 1)} onClick={() => {
                setItems(items.filter((_, j) => i !== j)); setItemError('');
              }}><XCircle /></button>
            </div>
          ))}
        </section>

        <section className="cc-card">
          <label htmlFor="customer-code">Код покупателя</label>
          <div className="cc-entry">
            <input id="customer-code" placeholder="CC1234567" autoComplete="off" maxLength={14}
              value={input} autoCapitalize="characters" onChange={e => changeCode(e.target.value)} />
            <button className="cc-icon" aria-label="Сканировать QR-код покупателя" onClick={() => setScan('client')}><QR /></button>
          </div>
          <div aria-live="polite">
            {target ? <div className="cc-success"><CheckCircle /> {target.name} · {target.code}</div>
              : search ? <p className="cc-help">{search} {search !== 'Проверяем код…' &&
                <button className="link" onClick={() => setRetry(v => v + 1)}>Повторить</button>}</p>
              : <p className="cc-help">Введите семь цифр или считайте QR-код из кабинета.</p>}
          </div>
          <label htmlFor="gross">Общий вес, кг</label>
          <input id="gross" inputMode="decimal" placeholder="0,000" maxLength={9} value={weight} onChange={e => {
            setWeight(e.target.value); setError('');
          }} />
          {!!weight && !grams && <p className="cc-error">Укажите вес больше нуля с точностью до грамма.</p>}
          <div className="cc-total" aria-live="polite">
            <div>К оплате<small>{grams ? kg(grams) + ' кг × ' : ''}{RATE} с./кг</small></div>
            <b>{money(grams ? charge(grams) : 0)}</b>
          </div>
          {error && <p className="cc-error" role="alert">{error}</p>}
          <button className="btn-primary" onClick={submit}
            disabled={!grams || !target || (!items.length && !pending.trim()) || busy}>
            {busy ? 'Отправляем…' : 'Готово'}
          </button>
        </section>
      </fieldset>
      {scan && <Scanner customer={scan === 'client'} close={() => setScan(null)}
        onCode={value => { if (scan === 'item') add(value); else changeCode(value); setScan(null); }} />}
    </>
  );
}
