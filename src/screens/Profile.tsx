import { useState } from 'react';
import { useStore } from '../store';
import { PageHead, Hero, Avatar } from '../components';
import { User } from '../icons';

export default function Profile() {
  const { profile, toast } = useStore();
  const [name, setName] = useState(profile.name);

  return (
    <div className="screen">
      <PageHead title="Профиль" />
      <Hero color="blue" icon={<User />} title="Настройка профиля" sub="Измените личные данные" />

      <div style={{ textAlign: 'center', margin: '8px 0 22px' }}>
        <div style={{ display: 'inline-block' }}><Avatar name={profile.name} size={92} /></div>
        <div style={{ marginTop: 10, color: 'var(--brand-hi)', fontWeight: 800, letterSpacing: '.06em' }}>ID: {profile.client_id}</div>
      </div>

      <div className="card">
        <div className="field-label">Имя</div>
        <div className="big-field" style={{ marginBottom: 16 }}>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field-label">Телефон</div>
        <div className="big-field">
          <input value={profile.phone} readOnly style={{ color: 'var(--text-3)' }} />
        </div>
      </div>

      <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => toast('Профиль сохранён')}>
        Сохранить
      </button>
    </div>
  );
}
