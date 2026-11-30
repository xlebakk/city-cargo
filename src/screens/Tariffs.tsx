import { useEffect, useState } from 'react';
import { getTariffs } from '../api';
import type { Tariff } from '../types';
import { Chart, Box } from '../icons';
import { PageHead, Hero } from '../components';

function rangeLabel(t: Tariff) {
  if (t.to === null) return `от ${t.from} кг`;
  return `${t.from} – ${t.to} кг`;
}

export default function Tariffs() {
  const [tab, setTab] = useState<'weight' | 'volume'>('weight');
  const [tariffs, setTariffs] = useState<Tariff[]>([]);
  useEffect(() => { getTariffs().then(setTariffs).catch(() => {}); }, []);

  return (
    <div className="screen">
      <PageHead title="Тарифы" />
      <Hero color="green" icon={<Chart />} title="Тарифы доставки" sub="Актуальные цены на доставку грузов" />

      <div className="seg">
        <button className={tab === 'weight' ? 'on' : ''} onClick={() => setTab('weight')}><Chart style={{ width: 18, height: 18 }} /> По весу</button>
        <button className={tab === 'volume' ? 'on' : ''} onClick={() => setTab('volume')}><Box style={{ width: 18, height: 18 }} /> По объёму</button>
      </div>

      {tab === 'weight' ? (
        tariffs.map((t, i) => (
          <div key={t.idx} className={`tariff-row ${i === tariffs.length - 1 ? 'active' : ''}`}>
            <div className="tnum">{t.idx}</div>
            <div>
              <div className="range">{rangeLabel(t)}{i === tariffs.length - 1 && <span className="best">выгодно</span>}</div>
              <div className="per">за 1 кг</div>
            </div>
            <div className="price">
              <b>{t.price.toFixed(2).replace('.', ',')}</b>
              <small>{t.currency}</small>
            </div>
          </div>
        ))
      ) : (
        <div className="tariff-row">
          <div className="tnum">м³</div>
          <div>
            <div className="range">за 1 м³</div>
            <div className="per">объёмный вес</div>
          </div>
          <div className="price"><b>280,00</b><small>USD</small></div>
        </div>
      )}

      <div className="info-note">
        <div className="i">i</div>
        <div>Оплата рассчитывается по наибольшей стоимости между весом и объёмом. Итоговая сумма = max(стоимость по весу, стоимость по объёму).</div>
      </div>
    </div>
  );
}
