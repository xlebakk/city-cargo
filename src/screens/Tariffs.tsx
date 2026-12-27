import { Chart } from '../icons';
import { PageHead, Hero } from '../components';
import { RATE } from '../cargo/price';

export default function Tariffs() {
  return (
    <div className="screen">
      <PageHead title="Тарифы" />
      <Hero color="green" icon={<Chart />} title="Доставка по весу" sub="Китай — Душанбе" />
      <div className="tariff-row active">
        <div className="tnum">кг</div>
        <div><div className="range">Единый тариф</div><div className="per">за 1 кг</div></div>
        <div className="price"><b>{RATE},00</b><small>TJS</small></div>
      </div>
      <div className="info-note"><div className="i">i</div>
        <div>Умножьте вес в килограммах на {RATE} сомони. Например, доставка 2,5 кг стоит {RATE * 2.5} сомони.</div>
      </div>
    </div>
  );
}
