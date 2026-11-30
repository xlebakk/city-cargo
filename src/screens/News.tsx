import { Mega, Doc } from '../icons';
import { PageHead, Hero } from '../components';

export default function News() {
  return (
    <div className="screen">
      <PageHead title="Новости" />
      <Hero color="purple" icon={<Mega />} title="Новости" sub="Актуальные новости и обновления" />
      <div className="empty" style={{ marginTop: 20, background: 'transparent', border: 'none' }}>
        <div className="eico" style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }}><Doc /></div>
        <p>Пока нет новостей</p>
      </div>
    </div>
  );
}
