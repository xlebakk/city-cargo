import { useStore } from './store';
import { HomeI, HomeFill, Chat, ChatFill, BoxFill, Gift, GiftFill, Gear, GearFill } from './icons';
import Login from './screens/Login';
import Home from './screens/Home';
import Orders from './screens/Orders';
import ChatScreen from './screens/ChatScreen';
import Bonuses from './screens/Bonuses';
import Options from './screens/Options';
import Tariffs from './screens/Tariffs';
import Calculator from './screens/Calculator';
import Delivery from './screens/Delivery';
import Lessons from './screens/Lessons';
import News from './screens/News';
import Referral from './screens/Referral';
import Pickup from './screens/Pickup';
import Profile from './screens/Profile';
import OrderList from './screens/OrderList';
import Notifications from './screens/Notifications';
import type { Page, Tab } from './store';

const PAGES: Record<Page, () => JSX.Element> = {
  tariffs: Tariffs,
  calc: Calculator,
  delivery: Delivery,
  lessons: Lessons,
  news: News,
  referral: Referral,
  pickup: Pickup,
  profile: Profile,
  orderlist: OrderList,
  notifications: Notifications,
};

const TABS: Record<Tab, () => JSX.Element> = {
  home: Home,
  chat: ChatScreen,
  orders: Orders,
  bonus: Bonuses,
  options: Options,
};

export default function App() {
  const { authed, tab, stack } = useStore();

  if (!authed) return <div className="app app-login"><Login /></div>;

  const top = stack[stack.length - 1];
  const Current = top ? PAGES[top] : TABS[tab];
  const hideTabbar = top === 'orderlist' || top === 'notifications';

  return (
    <div className="app">
      <Current />
      {!hideTabbar && <TabBar />}
    </div>
  );
}

function TabBar() {
  const { tab, stack, go } = useStore();
  const active = (t: Tab) => tab === t && stack.length === 0;
  return (
    <nav className="tabbar" aria-label="Основная навигация">
      <button className={`tab ${active('home') ? 'active' : ''}`} aria-current={active('home') ? 'page' : undefined} onClick={() => go('home')}>
        {active('home') ? <HomeFill /> : <HomeI />}<span>Главная</span>
      </button>
      <button className={`tab ${active('chat') ? 'active' : ''}`} aria-current={active('chat') ? 'page' : undefined} onClick={() => go('chat')}>
        {active('chat') ? <ChatFill /> : <Chat />}<span>Чат</span>
      </button>
      <button className={`tab center ${active('orders') ? 'active' : ''}`} aria-current={active('orders') ? 'page' : undefined} onClick={() => go('orders')}>
        <div className="fab"><BoxFill /></div><span>Заказы</span>
      </button>
      <button className={`tab ${active('bonus') ? 'active' : ''}`} aria-current={active('bonus') ? 'page' : undefined} onClick={() => go('bonus')}>
        {active('bonus') ? <GiftFill /> : <Gift />}<span>Бонусы</span>
      </button>
      <button className={`tab ${active('options') ? 'active' : ''}`} aria-current={active('options') ? 'page' : undefined} onClick={() => go('options')}>
        {active('options') ? <GearFill /> : <Gear />}<span>Опции</span>
      </button>
    </nav>
  );
}
