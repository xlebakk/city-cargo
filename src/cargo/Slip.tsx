import { ChevDown, Tag } from '../icons';
import { kg, money } from './price';
import type { Receipt } from './client';

const date = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Dushanbe', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

export function Slip({ data, admin, expanded = false }: { data: Receipt; admin: boolean; expanded?: boolean }) {
  return (
    <details className="cc-slip" open={expanded}>
      <summary>
        <div className="cc-row">
          <b>Чек № {String(data.id).padStart(5, '0')}</b><time>{date.format(data.created)}</time>
        </div>
        {admin && <p>{data.name} · {data.customer}</p>}
        <div className="cc-row cc-amount">
          <span>{kg(data.grams)} кг × {data.rate} с.</span>
          <strong>{money(data.total)}</strong><ChevDown />
        </div>
      </summary>
      <div className="cc-slip-body">
        <div className="cc-row"><span>Штрихкоды</span><b>{data.items.length} шт.</b></div>
        {data.items.map((item, i) => <div className="cc-line" key={i}><Tag /><span>{item}</span></div>)}
        <div className="cc-row"><span>К оплате за доставку</span><b>{money(data.total)}</b></div>
        <small>City Cargo · Расчёт стоимости доставки. Оплата не подтверждена.</small>
      </div>
    </details>
  );
}
