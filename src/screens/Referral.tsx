import { useState } from 'react';
import { useStore } from '../store';
import { GiftFill, Ticket, Copy, Share, Users, CheckCircle, Wallet } from '../icons';
import { PageHead, copyText } from '../components';
import mark from '../assets/mark-white.png';

export default function Referral() {
  const { profile, toast } = useStore();
  const [tab, setTab] = useState<'terms' | 'refs' | 'history'>('terms');
  const code = profile.client_id;

  return (
    <div className="screen">
      <PageHead title="Партнёрская программа" />

      <div className="bonus-hero">
        <img className="wm" src={mark} alt="" />
        <div className="bh-top">
          <div className="round-ico"><GiftFill /></div>
          <h2>Приглашайте и зарабатывайте</h2>
        </div>
        <p style={{ margin: '0 0 18px', opacity: .9, lineHeight: 1.4 }}>
          Делитесь кодом — получайте бонусы с каждой оплаты приглашённых клиентов
        </p>
        <div className="bonus-split">
          <div><div className="lbl">Баланс бонусов</div><div className="amt" style={{ fontSize: 28 }}>0,00</div><div className="cur">TJS</div></div>
          <div><div className="lbl">Всего заработано</div><div className="amt" style={{ fontSize: 28 }}>0,00</div><div className="cur">TJS</div></div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Ticket style={{ color: 'var(--green)', width: 24, height: 24 }} />
          <h3 style={{ margin: 0, fontSize: 18 }}>Ваш пригласительный код</h3>
        </div>
        <p style={{ color: 'var(--text-3)', fontSize: 14, lineHeight: 1.4, margin: '0 0 4px' }}>
          Ваш ID клиента — это ваш пригласительный код. Отправьте ссылку другу: когда он оформит первую доставку, вы получите бонус.
        </p>
        <div className="ref-code"><div className="code">{code}</div></div>
        <div className="ref-actions">
          <button className="ghost" onClick={async () => toast(await copyText(code) ? 'Код скопирован' : 'Не удалось скопировать')}>
            <Copy style={{ width: 20, height: 20 }} /> Скопировать
          </button>
          <button className="solid" onClick={() => toast('Поделиться кодом')}>
            <Share style={{ width: 20, height: 20 }} /> Поделиться
          </button>
        </div>
      </div>

      <div className="ref-stats">
        <div className="ref-stat">
          <div className="rc" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}><Users style={{ width: 22, height: 22 }} /></div>
          <div className="num">0</div><div className="cap">Приглашено</div>
        </div>
        <div className="ref-stat">
          <div className="rc" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}><CheckCircle style={{ width: 22, height: 22 }} /></div>
          <div className="num">0</div><div className="cap">Активных</div>
        </div>
        <div className="ref-stat">
          <div className="rc" style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}><Wallet style={{ width: 22, height: 22 }} /></div>
          <div className="num">0</div><div className="cap">Потрачено</div>
        </div>
      </div>

      <div className="seg">
        <button className={tab === 'terms' ? 'on' : ''} onClick={() => setTab('terms')}>Условия</button>
        <button className={tab === 'refs' ? 'on' : ''} onClick={() => setTab('refs')}>Мои рефералы</button>
        <button className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>История</button>
      </div>

      {tab === 'terms' && (
        <div className="card">
          <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>Условия начислений</h3>
          <p style={{ color: 'var(--text-3)', fontSize: 14, lineHeight: 1.4, margin: 0 }}>
            Бонусы зачисляются автоматически после оплаты заказа приглашённого клиента
          </p>
          <div className="grid-list"><div className="glabel" style={{ marginTop: 10 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="opt-ico" style={{ background: 'var(--blue-soft)', color: 'var(--blue)', width: 40, height: 40 }}><CheckCircle style={{ width: 20, height: 20 }} /></span>
              Макс. списание бонусов
            </span>
            <span className="gval">100%</span>
          </div></div>
        </div>
      )}
      {tab === 'refs' && (
        <div className="empty"><div className="eico"><Users /></div><p>У вас пока нет рефералов</p></div>
      )}
      {tab === 'history' && (
        <div className="empty"><div className="eico" style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }}><Wallet /></div><p>История начислений пуста</p></div>
      )}
    </div>
  );
}
