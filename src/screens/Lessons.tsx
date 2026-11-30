import { Play } from '../icons';
import { PageHead, Hero } from '../components';

export default function Lessons() {
  return (
    <div className="screen">
      <PageHead title="Уроки" />
      <Hero color="purple" icon={<Play />} title="Уроки" sub="Обучающие материалы" />
      <div className="empty" style={{ marginTop: 20 }}>
        <div className="eico"><Play /></div>
        <p>Категорий пока нет</p>
      </div>
    </div>
  );
}
