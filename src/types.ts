export type OrderStatus =
  | 'received_china'
  | 'in_transit'
  | 'customs'
  | 'sorting'
  | 'ready_for_pickup'
  | 'received_by_client';

export interface Order {
  id: number;
  track_code: string;
  created_at: string;
  status: OrderStatus;
  status_label: string;
  weight: number | null;
  volume: number | null;
  amount: number;
  currency: string;
  paid: boolean;
}

export interface Tariff {
  idx: number;
  from: number;
  to: number | null;
  price: number;
  currency: string;
}

export interface Warehouse {
  id: number;
  name: string;
  address: string;
  cn_contact: string;
  cn_phone: string;
  cn_address: string;
}

export interface Profile {
  name: string;
  phone: string;
  client_id: string;
  avatar: string | null;
}

export interface ChatMessage {
  id: number;
  text: string;
  mine: boolean;
  time: string;
}

export interface Notification {
  id: number;
  title: string;
  body: string;
  time: string;
  read: boolean;
}
