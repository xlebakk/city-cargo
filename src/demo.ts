import type { Order, Tariff, Warehouse, Profile, ChatMessage, Notification } from './types';

export const DEMO_PROFILE: Profile = {
  name: 'Nazri',
  phone: '+992 20 006 66 77',
  client_id: 'CC1047',
  avatar: null,
};

// mirrors the real "Список трек-кодов" screen
export const DEMO_ORDERS: Order[] = [
  { id: 1, track_code: 'JT5550312427944', created_at: '2026-11-25T01:01:00', status: 'received_china', status_label: 'Получено в Китае', weight: 2.58, volume: null, amount: 85, currency: 'TJS', paid: false },
  { id: 2, track_code: 'JT5550312427853', created_at: '2026-11-25T06:01:00', status: 'received_china', status_label: 'Получено в Китае', weight: 2.98, volume: null, amount: 98, currency: 'TJS', paid: false },
  { id: 3, track_code: 'JT5547327192542', created_at: '2026-11-16T06:04:00', status: 'received_china', status_label: 'Получено в Китае', weight: 0.08, volume: null, amount: 10, currency: 'TJS', paid: false },
  { id: 4, track_code: '79159343065874', created_at: '2026-11-16T05:18:00', status: 'received_china', status_label: 'Получено в Китае', weight: 1.4, volume: null, amount: 39, currency: 'TJS', paid: false },
  { id: 5, track_code: 'JT5547446213658', created_at: '2026-11-16T08:18:00', status: 'received_china', status_label: 'Получено в Китае', weight: 3.2, volume: null, amount: 110, currency: 'TJS', paid: false },
  { id: 6, track_code: 'JT5547446213701', created_at: '2026-11-15T19:40:00', status: 'received_china', status_label: 'Получено в Китае', weight: 1.1, volume: null, amount: 32, currency: 'TJS', paid: false },
];

export const DEMO_TARIFFS: Tariff[] = [
  { idx: 1, from: 0, to: 20, price: 3.5, currency: 'USD' },
  { idx: 2, from: 20, to: 30, price: 3.2, currency: 'USD' },
  { idx: 3, from: 30, to: null, price: 3.0, currency: 'USD' },
];

export const CN_WAREHOUSE = {
  phone: '19511389519',
  address: '浙江省金华市义乌市福田街道陶界岭小区77幢3单元一楼仓库后面 S-10',
};

// Dushanbe pickup points — replace with real City Cargo branches
export const DEMO_WAREHOUSES: Warehouse[] = [
  {
    id: 1,
    name: 'Душанбе · Главный офис',
    address: 'г. Душанбе, адрес уточняется',
    cn_contact: '',
    cn_phone: CN_WAREHOUSE.phone,
    cn_address: CN_WAREHOUSE.address,
  },
];

export const DEMO_CHAT: ChatMessage[] = [
  { id: 1, text: 'Здравствуйте! Это поддержка City Cargo. Чем можем помочь?', mine: false, time: '10:24' },
];

export const DEMO_NOTIFICATIONS: Notification[] = [
  { id: 1, title: 'Посылка получена в Китае', body: 'Трек JT5550312427944 поступил на склад', time: 'Сегодня, 01:01', read: false },
  { id: 2, title: 'Новый тариф', body: 'Обновлены цены на доставку из Китая', time: 'Вчера, 14:30', read: true },
];

export const STATUS_META: Record<string, { label: string; color: string; soft: string }> = {
  all: { label: 'Все заказы', color: '#17C669', soft: 'rgba(23,198,105,.14)' },
  unpaid: { label: 'Не оплаченое', color: '#F04458', soft: 'rgba(240,68,88,.16)' },
  received_china: { label: 'Получено в Китае', color: '#4F7DFF', soft: 'rgba(79,125,255,.16)' },
  in_transit: { label: 'Находятся в пути', color: '#E8912A', soft: 'rgba(232,145,42,.16)' },
  customs: { label: 'Таможенная декларация', color: '#8B7FE8', soft: 'rgba(139,127,232,.16)' },
  sorting: { label: 'Находится в сортировке', color: '#4FA9FF', soft: 'rgba(79,169,255,.16)' },
  ready_for_pickup: { label: 'Готово к выдаче', color: '#17C669', soft: 'rgba(23,198,105,.14)' },
  received_by_client: { label: 'Получено вами', color: '#17C669', soft: 'rgba(23,198,105,.14)' },
};

export const MARKETPLACES = [
  { name: 'Pinduoduo', short: '拼', bg: '#E02020' },
  { name: '1688', short: '1688', bg: '#FF6A00' },
  { name: 'Taobao', short: '淘', bg: '#FF5000' },
  { name: 'Poizon', short: 'P', bg: '#111111' },
  { name: 'Alibaba', short: '', bg: '#FF6A00' },
];
