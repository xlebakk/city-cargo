import { useStore } from '../store';
import { Plus, Box } from '../icons';
import { PageHead } from '../components';

export default function Delivery() {
  const { toast } = useStore();
  return (
    <div className="screen">
      <PageHead title="Доставка" />
      <button className="btn-primary" onClick={() => toast('Форма заявки на доставку')} style={{ marginBottom: 22 }}>
        <span style={{ display: 'grid', placeItems: 'center', width: 26, height: 26, borderRadius: '50%', background: 'rgba(12,24,6,.15)' }}>
          <Plus style={{ width: 18, height: 18 }} />
        </span>
        Оставить заявку
      </button>

      <h3 className="section-title">История заявок</h3>
      <div className="empty">
        <div className="eico"><Box /></div>
        <h4>Заявок пока нет</h4>
        <p>Оставьте заявку — курьер доставит посылку до двери</p>
      </div>
    </div>
  );
}
