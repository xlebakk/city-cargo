import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { getOrders } from '../api';
import { MARKETPLACES, CN_WAREHOUSE } from '../demo';
import type { Order } from '../types';
import {
  Bell, Chart, Calc, Truck, Play, Mega, Pin, Chevron, Copy, Gift, ArrowRight, AlertCircle,
} from '../icons';
import { Avatar, copyText } from '../components';
import mark from '../assets/mark-white.png';
import mp1688 from '../assets/mp/1688.jpg';
import mpAli from '../assets/mp/alibaba.jpg';
import mpPdd from '../assets/mp/pinduoduo.jpg';
import mpPoi from '../assets/mp/poizon.jpg';
import mpTao from '../assets/mp/taobao.jpg';

const MP_IMG: Record<string, string> = {
  Pinduoduo: mpPdd, '1688': mp1688, Taobao: mpTao, Poizon: mpPoi, Alibaba: mpAli,
};

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export default function Home() {
  const { profile, pickup, mode, go, push, toast } = useStore();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [slide, setSlide] = useState(0);
  const slidesRef = useRef<HTMLDivElement>(null);

  useEffect(() => { getOrders().then(setOrders).catch(() => {}); }, []);

  const unpaid = orders?.filter((o) => !o.paid).reduce((s, o) => s + o.amount, 0);
  const active = orders?.filter((o) => o.status !== 'received_by_client').length;
  const id = profile.client_id;

  const copy = async (text: string, confirmation: string) => {
    toast(await copyText(text) ? confirmation : 'Не удалось скопировать');
  };
  const copyAll = () => copy(
    `收货人：${id}\n手机号：${CN_WAREHOUSE.phone}\n详细地址：${CN_WAREHOUSE.address} ${id}`,
    'Адрес скопирован целиком',
  );

  const onScroll = () => {
    const el = slidesRef.current;
    if (el) setSlide(el.scrollLeft > (el.scrollWidth - el.clientWidth) / 2 ? 1 : 0);
  };

  const showSlide = (index: number) => {
    const el = slidesRef.current;
    el?.scrollTo({
      left: index ? el.scrollWidth - el.clientWidth : 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  const quicks = [
    { icon: <Chart />, label: 'Тарифы', onClick: () => push('tariffs') },
    { icon: <Calc />, label: 'Расчёт', onClick: () => push('calc') },
    { icon: <Truck />, label: 'Доставка', onClick: () => push('delivery') },
    { icon: <Play />, label: 'Уроки', onClick: () => push('lessons') },
    { icon: <Mega />, label: 'Новости', onClick: () => push('news') },
  ];

  return (
    <main className="screen">
      <div className="topbar">
        <div className="user">
          <Avatar name={profile.name} />
          <div style={{ minWidth: 0 }}>
            <div className="hello">{greeting()},</div>
            <h1 className="user-name">{profile.name}</h1>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="icon-btn" aria-label="Уведомления" onClick={() => push('notifications')}><Bell /></button>
        </div>
      </div>

      <div className="member">
        <img className="wm" src={mark} alt="" />
        <div className="member-top">
          <div className="member-brand"><img src={mark} alt="" />CITY CARGO</div>
          {mode === 'demo' && <span className="chip-tier">Демо</span>}
        </div>
        <div className="member-label">Ваш ID клиента</div>
        <div className="member-id">
          <b>{id}</b>
          <button aria-label="Копировать ID клиента" onClick={() => copy(id, 'ID скопирован')}><Copy /></button>
        </div>
        <div className="member-stats">
          <button onClick={() => go('orders')}><span className="k">Активные</span><span className="v">{active ?? '—'}</span></button>
          <div><span className="k">К оплате</span><span className="v">{unpaid?.toLocaleString('ru-RU') ?? '—'}{unpaid !== undefined && <small>TJS</small>}</span></div>
          <button onClick={() => go('bonus')}><span className="k">Бонусы</span><span className="v">0<small>TJS</small></span></button>
        </div>
      </div>

      <a className="cc-demo-link" href="/?cabinet">Перейти в личный кабинет</a>
      <div className="quick-row">
        {quicks.map((q) => (
          <button key={q.label} className="quick" onClick={q.onClick}>
            <div className="quick-ico">{q.icon}</div>
            <span>{q.label}</span>
          </button>
        ))}
      </div>

      <div className="slider">
        <div className="slides" ref={slidesRef} onScroll={onScroll}>
          <button className="slide s1" onClick={() => push('calc')}>
            <div>
              <div className="eyebrow">Китай → Душанбе</div>
              <h2>Доставка<br />30 с. за кг</h2>
            </div>
            <div className="row">
              <span className="cta">Рассчитать <ArrowRight /></span>
            </div>
          </button>
          <button className="slide s2" onClick={() => push('referral')}>
            <img className="art" src={mark} alt="" />
            <div>
              <div className="eyebrow">Партнёрская программа</div>
              <h2>Приглашайте друзей и получайте бонусы</h2>
            </div>
            <div className="row">
              <span style={{ fontSize: 13, fontWeight: 700, opacity: .7 }}>до 100% оплаты бонусами</span>
              <span className="cta">Подробнее <ArrowRight /></span>
            </div>
          </button>
        </div>
        <div className="dots">
          {['Доставка', 'Партнёрская программа'].map((label, i) => (
            <button key={label} className={`dot ${i === slide ? 'on' : ''}`} aria-label={`Баннер «${label}»`}
              aria-current={i === slide ? 'true' : undefined} onClick={() => showSlide(i)} />
          ))}
        </div>
      </div>

      <button className="select-card glass press" onClick={() => push('pickup')}>
        <div className="pin"><Pin /></div>
        <div style={{ minWidth: 0 }}>
          <div className="lead">Пункт выдачи</div>
          <div className="main">{pickup ? pickup.name : 'Выберите пункт выдачи'}</div>
          {pickup && <div className="sub">{pickup.address}</div>}
        </div>
        <span className="chev"><Chevron /></span>
      </button>

      <button className="promo-card press" onClick={() => push('referral')}>
        <div className="g"><Gift /></div>
        <div>
          <h3>Заработайте с нами</h3>
          <p>Ваш ID — пригласительный код</p>
        </div>
        <span className="chev"><Chevron /></span>
      </button>

      <div className="sec-head">
        <h3 className="section-title">Адрес склада в Китае</h3>
      </div>
      <div className="addr-card glass">
        <div className="addr-top">
          <div className="flag">🇨🇳 Иу · Чжэцзян</div>
          <button className="copy-all" onClick={copyAll}><Copy /> Копировать всё</button>
        </div>
        <div className="addr-row">
          <div className="addr-k"><div className="cn">收货人</div><div className="ru">Получатель</div></div>
          <div className="addr-val">{id}</div>
          <button className="copy-btn" aria-label="Копировать получателя" onClick={() => copy(id, 'Получатель скопирован')}><Copy /></button>
        </div>
        <div className="addr-row">
          <div className="addr-k"><div className="cn">手机号</div><div className="ru">Телефон</div></div>
          <div className="addr-val">{CN_WAREHOUSE.phone}</div>
          <button className="copy-btn" aria-label="Копировать телефон склада" onClick={() => copy(CN_WAREHOUSE.phone, 'Телефон скопирован')}><Copy /></button>
        </div>
        <div className="addr-row">
          <div className="addr-k"><div className="cn">详细地址</div><div className="ru">Адрес</div></div>
          <div className="addr-val long">{CN_WAREHOUSE.address} {id}</div>
          <button className="copy-btn" aria-label="Копировать адрес склада" onClick={() => copy(`${CN_WAREHOUSE.address} ${id}`, 'Адрес скопирован')}><Copy /></button>
        </div>
        <div className="warn"><AlertCircle /> {mode === 'demo' ? 'Это тестовый адрес. Не отправляйте на него посылки.' : <>Всегда указывайте ваш ID {id} — без него посылку не получится идентифицировать.</>}</div>
      </div>

      <div className="sec-head" style={{ marginTop: 26 }}>
        <h3 className="section-title">Покупайте на маркетплейсах</h3>
      </div>
      <div className="mp-row">
        {MARKETPLACES.map((m) => (
          <div key={m.name} className="mp-item glass">
            <img src={MP_IMG[m.name]} alt="" />
            <span>{m.name}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
