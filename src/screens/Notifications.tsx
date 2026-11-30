import { useState } from 'react';
import { DEMO_NOTIFICATIONS } from '../demo';
import { Bell, BoxFill } from '../icons';
import { PageHead } from '../components';

export default function Notifications() {
  const [items, setItems] = useState(DEMO_NOTIFICATIONS);

  return (
    <div className="screen no-tabbar">
      <PageHead title="Уведомления" />
      {items.length > 0 && (
        <button className="src-banner" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setItems((i) => i.map((x) => ({ ...x, read: true })))}>
          <span className="sw">Отметить все как прочитанные</span>
        </button>
      )}
      {items.map((n) => (
        <div key={n.id} className="card tappable" style={{ display: 'flex', gap: 14, opacity: n.read ? 0.7 : 1 }}>
          <div className="opt-ico" style={{ background: 'var(--green-soft)', color: 'var(--green)', flexShrink: 0 }}><BoxFill /></div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 15 }}>{n.title}</strong>
              {!n.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} />}
            </div>
            <p style={{ margin: '4px 0 6px', color: 'var(--text-2)', fontSize: 14, lineHeight: 1.35 }}>{n.body}</p>
            <span style={{ color: 'var(--text-3)', fontSize: 12 }}>{n.time}</span>
          </div>
        </div>
      ))}
      {items.length === 0 && (
        <div className="empty"><div className="eico"><Bell /></div><p>Нет уведомлений</p></div>
      )}
    </div>
  );
}
