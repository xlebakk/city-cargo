import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { getOrders } from '../api';
import type { Order } from '../types';
import {
  BoxFill, Box, AlertCircle, Clock, Shield, Inbox, DocDown, CheckCircle, Search, Tag,
} from '../icons';
import { Hero, SourceBanner } from '../components';

type Cell = { key: string; label: string; icon: JSX.Element; color: string; soft: string; count: (o: Order[]) => number };

export const CELLS: Cell[] = [
  { key: 'all', label: 'Все заказы', icon: <Box />, color: '#8FD43A', soft: 'rgba(126,199,42,.14)', count: (o) => o.length },
  { key: 'unpaid', label: 'Не оплачено', icon: <AlertCircle />, color: '#FF5C70', soft: 'rgba(255,92,112,.14)', count: (o) => o.filter((x) => !x.paid).length },
  { key: 'received_china', label: 'Получено в Китае', icon: <BoxFill />, color: '#6E9BFF', soft: 'rgba(110,155,255,.14)', count: (o) => o.filter((x) => x.status === 'received_china').length },
  { key: 'in_transit', label: 'В пути', icon: <Clock />, color: '#F5A93A', soft: 'rgba(245,169,58,.14)', count: (o) => o.filter((x) => x.status === 'in_transit').length },
  { key: 'customs', label: 'Таможня', icon: <Shield />, color: '#A48BFF', soft: 'rgba(164,139,255,.14)', count: (o) => o.filter((x) => x.status === 'customs').length },
  { key: 'sorting', label: 'Сортировка', icon: <Inbox />, color: '#4FC3F7', soft: 'rgba(79,195,247,.14)', count: (o) => o.filter((x) => x.status === 'sorting').length },
  { key: 'ready_for_pickup', label: 'Готово к выдаче', icon: <DocDown />, color: '#3BE37A', soft: 'rgba(59,227,122,.14)', count: (o) => o.filter((x) => x.status === 'ready_for_pickup').length },
  { key: 'received_by_client', label: 'Получено вами', icon: <CheckCircle />, color: '#A7B1A8', soft: 'rgba(167,177,168,.12)', count: (o) => o.filter((x) => x.status === 'received_by_client').length },
];

export default function Orders() {
  const { push, toast, setFilter } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [lost, setLost] = useState('');

  useEffect(() => { getOrders().then(setOrders).catch(() => {}); }, []);
  const open = (key: string) => { setFilter(key); push('orderlist'); };

  return (
    <div className="screen">
      <SourceBanner />
      <Hero color="green" icon={<BoxFill />} title="Мои посылки" sub="Отслеживание и оплата заказов" count={orders.length} countLabel="всего" />

      <button className="search" style={{ width: '100%' }} onClick={() => open('all')}>
        <Search />
        <span style={{ color: 'var(--text-3)', fontSize: 15, fontWeight: 500 }}>Поиск по трек-коду…</span>
      </button>

      <div className="stat-grid">
        {CELLS.map((c) => {
          const n = c.count(orders);
          return (
            <button key={c.key} className="stat-card" onClick={() => open(c.key)}>
              {n > 0 && <span className="glow" style={{ background: c.color }} />}
              <div className="row1">
                <div className="stat-ico" style={{ background: c.soft, color: c.color }}>{c.icon}</div>
                <div className={`stat-count ${n === 0 ? 'zero' : ''}`}>{n}</div>
              </div>
              <div className="stat-name">{c.label}</div>
            </button>
          );
        })}
      </div>

      <div className="lost-card glass">
        <div className="lost-head">
          <div className="stat-ico" style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}><Search /></div>
          <div>
            <h3>Не нашли свой товар?</h3>
            <p>Проверьте в списке потерянных</p>
          </div>
        </div>
        <div className="lost-input">
          <div className="field">
            <Tag style={{ color: 'var(--text-3)', width: 18, height: 18 }} />
            <input placeholder="Введите трек-код" value={lost} onChange={(e) => setLost(e.target.value)} />
          </div>
          <button className="sq-btn" onClick={() => toast(lost ? 'В потерянных не найдено' : 'Введите трек-код')}><Search /></button>
        </div>
      </div>
    </div>
  );
}
