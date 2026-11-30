import { useStore } from '../store';
import { Pin, CheckCircle, Chevron } from '../icons';
import { PageHead, Hero } from '../components';

export default function Pickup() {
  const { warehouses, pickup, setPickup, toast } = useStore();

  return (
    <div className="screen">
      <PageHead title="Пункт выдачи" />
      <Hero color="green" icon={<Pin />} title="Ваш пункт выдачи" sub="Выберите ближайший склад — адрес и телефон появятся на главной" />

      {pickup && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="field-label">Текущий пункт выдачи</div>
          <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 6 }}>{pickup.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-2)', fontSize: 13.5, fontWeight: 600 }}><Pin style={{ width: 18, height: 18, color: 'var(--brand-hi)' }} /> {pickup.address}</div>
        </div>
      )}

      <div className="sec-head">
        <h3 className="section-title" style={{ margin: 0 }}>Все пункты выдачи</h3>
        <span style={{ color: 'var(--text-3)' }}>{warehouses.length}</span>
      </div>

      {warehouses.map((w) => {
        const sel = pickup?.id === w.id;
        return (
          <div key={w.id} className={`pk-item ${sel ? 'sel' : ''}`}>
            <div className="pk-top">
              <div className="pk-dot" style={{ background: sel ? 'var(--brand-grad)' : 'var(--surface-2)', color: sel ? '#0C1806' : 'var(--text-3)' }}><Pin /></div>
              <div style={{ flex: 1 }}>
                <div className="nm">{w.name}</div>
                <div className="ad">{w.address}</div>
              </div>
              <span className="radio" />
            </div>
            <div className="pk-actions">
              <button className="map-btn" onClick={() => toast('Открыть на карте')}><Pin style={{ width: 18, height: 18 }} /> На карте</button>
              {sel ? (
                <div className="selected-full"><CheckCircle style={{ width: 18, height: 18 }} /> Выбрано</div>
              ) : (
                <button className="pick-btn" onClick={() => { setPickup(w); toast('Пункт выдачи выбран'); }}>
                  <Chevron style={{ width: 18, height: 18 }} /> Выбрать этот пункт
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
