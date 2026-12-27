import { useStore } from '../store';
import { User, Globe, Pin, Doc, Ban, Truck, Shield, Star, Chevron, Phone, Chat } from '../icons';
import { Avatar } from '../components';
import { InstallApp } from '../InstallApp';
import logo from '../assets/logo-white.png';

export default function Options() {
  const { profile, push, go, signOut, toast } = useStore();

  const Item = ({ icon, color, soft, name, right, onClick }: {
    icon: JSX.Element; color: string; soft: string; name: string; right?: string; onClick: () => void;
  }) => (
    <button className="opt-item" onClick={onClick}>
      <div className="opt-ico" style={{ background: soft, color }}>{icon}</div>
      <span className="opt-name">{name}</span>
      {right && <span className="opt-right">{right}</span>}
      <span className="chev"><Chevron /></span>
    </button>
  );

  return (
    <div className="screen">
      <h1 className="page-title" style={{ marginBottom: 18 }}>Профиль</h1>

      <button className="profile-card glass press" onClick={() => push('profile')}>
        <Avatar name={profile.name} size={58} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="nm">{profile.name}</div>
          <div className="ph">{profile.phone}</div>
          <span className="id">ID {profile.client_id}</span>
        </div>
        <span className="chev"><Chevron /></span>
      </button>

      <div className="group-label">Аккаунт</div>
      <div className="opt-group">
        <InstallApp inOptions />
        <Item icon={<User />} color="#6E9BFF" soft="var(--blue-soft)" name="Личные данные" onClick={() => push('profile')} />
        <Item icon={<Pin />} color="#8FD43A" soft="var(--green-soft)" name="Пункт выдачи" onClick={() => push('pickup')} />
        <Item icon={<Doc />} color="#A48BFF" soft="var(--purple-soft)" name="История заказов" onClick={() => push('orderlist')} />
        <Item icon={<Globe />} color="#4FC3F7" soft="rgba(79,195,247,.14)" name="Язык" right="Русский" onClick={() => toast('Скоро: Тоҷикӣ и English')} />
      </div>

      <div className="group-label">Доставка</div>
      <div className="opt-group">
        <Item icon={<Ban />} color="#FF5C70" soft="var(--red-soft)" name="Запрещённые товары" onClick={() => toast('Раздел в разработке')} />
        <Item icon={<Truck />} color="#F5A93A" soft="var(--orange-soft)" name="Условия и сроки" onClick={() => toast('Раздел в разработке')} />
      </div>

      <div className="group-label">Поддержка</div>
      <div className="opt-group">
        <Item icon={<Chat />} color="#8FD43A" soft="var(--green-soft)" name="Написать в поддержку" onClick={() => go('chat')} />
        <Item icon={<Phone />} color="#6E9BFF" soft="var(--blue-soft)" name="Позвонить" onClick={() => toast('Номер поддержки появится здесь')} />
        <Item icon={<Shield />} color="#A7B1A8" soft="var(--surface-2)" name="Конфиденциальность" onClick={() => toast('Раздел в разработке')} />
        <Item icon={<Star />} color="#F5A93A" soft="var(--orange-soft)" name="Оценить приложение" onClick={() => toast('Спасибо!')} />
      </div>

      <button className="logout" onClick={signOut}>Выйти из аккаунта</button>

      <div className="footer-note">
        <img src={logo} alt="" />
        City Cargo · версия 1.0.0
      </div>
    </div>
  );
}
