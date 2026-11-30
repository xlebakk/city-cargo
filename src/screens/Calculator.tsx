import { useEffect, useState } from 'react';
import { getTariffs, calcDelivery } from '../api';
import type { Tariff } from '../types';
import { Calc, Chart, Box, Tag } from '../icons';
import { PageHead, Hero } from '../components';

export default function Calculator() {
  const [tab, setTab] = useState<'weight' | 'volume'>('weight');
  const [tariffs, setTariffs] = useState<Tariff[]>([]);
  const [weight, setWeight] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { getTariffs().then(setTariffs).catch(() => {}); }, []);

  const run = () => {
    const value = weight.trim().replace(',', '.');
    const w = Number(value);
    if (!/^\d*\.?\d+$/.test(value) || !Number.isFinite(w) || w <= 0) {
      setResult(null);
      setError('Введите вес больше нуля.');
      return;
    }
    if (!tariffs.length) return;
    setError('');
    setResult(calcDelivery(w, tariffs));
  };

  return (
    <div className="screen">
      <PageHead title="Расчёт" />
      <Hero color="green" icon={<Calc />} title="Калькулятор доставки" sub="Узнайте стоимость доставки груза" />

      <div className="seg">
        <button className={tab === 'weight' ? 'on' : ''} aria-pressed={tab === 'weight'} onClick={() => setTab('weight')}><Chart style={{ width: 18, height: 18 }} /> По весу</button>
        <button className={tab === 'volume' ? 'on' : ''} aria-pressed={tab === 'volume'} onClick={() => setTab('volume')}><Box style={{ width: 18, height: 18 }} /> По объёму</button>
      </div>

      {tab === 'volume' ? (
        <div className="card">
          <h3 className="section-title">Расчёт по габаритам</h3>
          <p className="calc-help">Сейчас в приложении доступен расчёт по весу.</p>
          <button className="btn-primary" onClick={() => setTab('weight')}>Рассчитать по весу</button>
        </div>
      ) : (
        <>
          <div className="card">
            <label className="field-label" htmlFor="cargo-weight">Вес груза</label>
            <div className="big-field">
              <div className="bico"><Chart /></div>
              <input id="cargo-weight" inputMode="decimal" placeholder="Введите вес (кг)" value={weight}
                aria-invalid={error ? true : undefined} aria-describedby={error ? 'cargo-weight-error' : undefined}
                onChange={(e) => { setWeight(e.target.value); setResult(null); setError(''); }}
                onKeyDown={(e) => { if (e.key === 'Enter') run(); }} />
              <span className="suffix">кг</span>
            </div>
            {error && <p className="err" id="cargo-weight-error" role="alert">{error}</p>}
            <button className="btn-primary" onClick={run} disabled={!tariffs.length}><Calc /> Рассчитать</button>

            {result !== null && (
              <div className="result" role="status">
                <div className="k">Примерная стоимость</div>
                <div className="v">{result.toFixed(2).replace('.', ',')} <small>USD</small></div>
                <div className="s">≈ {Math.round(result * 10.9)} TJS · {weight} кг</div>
              </div>
            )}
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <Tag style={{ color: 'var(--brand-hi)', width: 20, height: 20 }} />
              <h3 style={{ margin: 0, fontSize: 17 }}>Тарифная сетка (вес)</h3>
            </div>
            <div className="grid-list">
              {tariffs.map((t) => (
                <div key={t.idx} className="glabel">
                  <span>{t.to === null ? `от ${t.from} кг` : `${t.from} – ${t.to} кг`}</span>
                  <span className="gval">{t.price.toFixed(2).replace('.', ',')} USD/кг</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
