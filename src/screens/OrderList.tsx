import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { getOrders } from '../api';
import type { Order, OrderStatus } from '../types';
import { XCircle, CheckCircle, Search, Copy, BoxFill } from '../icons';
import { PageHead, copyText } from '../components';
import { CELLS } from './Orders';

const STAGES: { key: OrderStatus; label: string }[] = [
  { key: 'received_china', label: 'Китай' },
  { key: 'in_transit', label: 'В пути' },
  { key: 'customs', label: 'Таможня' },
  { key: 'sorting', label: 'Сортировка' },
  { key: 'ready_for_pickup', label: 'Выдача' },
];

function fmtDate(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} · ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function matches(o: Order, key: string) {
  if (key === 'all') return true;
  if (key === 'unpaid') return !o.paid;
  return o.status === key;
}

export default function OrderList() {
  const { filter, setFilter, toast } = useStore();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => { getOrders().then(setOrders).catch(() => setOrders([])); }, []);

  const list = useMemo(
    () => (orders || []).filter((o) => matches(o, filter) && o.track_code.toLowerCase().includes(q.toLowerCase())),
    [orders, q, filter],
  );

  return (
    <div className="screen no-tabbar">
      <PageHead title="Трек-коды" />
      <div className="search">
        <Search />
        <input placeholder="Поиск по трек-коду…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="filters">
        {CELLS.map((c) => (
          <button key={c.key} className={filter === c.key ? 'on' : ''} onClick={() => setFilter(c.key)}>
            {c.label}<b>{orders ? c.count(orders) : 0}</b>
          </button>
        ))}
      </div>

      {orders === null ? (<><div className="skeleton" /><div className="skeleton" /></>) : list.map((o) => {
        const cell = CELLS.find((c) => c.key === o.status) || CELLS[2];
        const stage = Math.max(0, STAGES.findIndex((s) => s.key === o.status));
        const done = o.status === 'received_by_client' ? STAGES.length : stage + 1;
        return (
          <div key={o.id} className="order-card glass">
            <div className="order-top">
              <div className="order-ico" style={{ background: cell.soft, color: cell.color }}><BoxFill style={{ width: 22, height: 22 }} /></div>
              <div style={{ minWidth: 0 }}>
                <div className="order-track">
                  {o.track_code}
                  <button aria-label="Копировать трек-код" onClick={async () => toast(await copyText(o.track_code) ? 'Трек-код скопирован' : 'Не удалось скопировать')}><Copy /></button>
                </div>
                <div className="order-date">{fmtDate(o.created_at)}</div>
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <span className="badge" style={{ background: cell.soft, color: cell.color, marginLeft: 0 }}><span className="dot" />{o.status_label}</span>
            </div>

            <div className="progress">{STAGES.map((s, i) => <i key={s.key} className={i < done ? 'done' : ''} />)}</div>
            <div className="progress-labels">
              {STAGES.map((s, i) => <span key={s.key} className={i === done - 1 ? 'cur' : ''}>{s.label}</span>)}
            </div>

            <div className="order-stats">
              <div className="order-stat"><div className="k">Вес</div><div className="v">{o.weight != null ? o.weight.toFixed(2).replace('.', ',') : '—'} <small>кг</small></div></div>
              <div className="order-stat"><div className="k">Объём</div><div className="v">{o.volume != null ? o.volume : '—'} <small>м³</small></div></div>
              <div className="order-stat"><div className="k">Сумма</div><div className="v">{o.amount} <small>{o.currency}</small></div></div>
            </div>
            <div className="pay">
              <span className={`pay-badge ${o.paid ? 'paid' : 'unpaid'}`}>
                {o.paid ? <CheckCircle /> : <XCircle />}{o.paid ? 'Оплачено' : 'Не оплачено'}
              </span>
              {!o.paid && <button className="pay-btn" onClick={() => toast('Оплата при получении на пункте выдачи')}>Оплатить {o.amount} TJS</button>}
            </div>
          </div>
        );
      })}

      {orders !== null && list.length === 0 && (
        <div className="empty">
          <div className="eico"><Search /></div>
          <h4>Ничего не найдено</h4>
          <p>В этой категории пока нет посылок</p>
        </div>
      )}
    </div>
  );
}
