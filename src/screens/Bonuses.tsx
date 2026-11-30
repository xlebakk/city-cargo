import { useStore } from '../store';
import { Gift, Wallet, Users, ArrowRight } from '../icons';
import mark from '../assets/mark-white.png';

export default function Bonuses() {
  const { push } = useStore();
  return (
    <div className="screen">
      <h1 className="page-title" style={{ marginBottom: 18 }}>Бонусы</h1>
      <div className="bonus-hero">
        <img className="wm" src={mark} alt="" />
        <div className="bh-top">
          <div className="round-ico"><Gift /></div>
          <h2>Бонусный счёт</h2>
        </div>
        <div className="bonus-split">
          <div><div className="lbl">Баланс</div><div className="amt">0,00</div><div className="cur">TJS</div></div>
          <div><div className="lbl">Заработано</div><div className="amt">0,00</div><div className="cur">TJS</div></div>
        </div>
      </div>

      <button className="promo-card press" onClick={() => push('referral')}>
        <div className="g"><Users /></div>
        <div>
          <h3>Пригласите друга</h3>
          <p>Бонус с каждой его оплаты</p>
        </div>
        <span className="chev"><ArrowRight /></span>
      </button>

      <h3 className="section-title">История операций</h3>
      <div className="empty">
        <div className="eico"><Wallet /></div>
        <h4>Пока пусто</h4>
        <p>Здесь появятся все начисления и списания бонусов</p>
      </div>
    </div>
  );
}
