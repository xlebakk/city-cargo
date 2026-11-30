import type { Order, Tariff, Warehouse, Profile } from './types';
import {
  DEMO_ORDERS, DEMO_TARIFFS, DEMO_WAREHOUSES, DEMO_PROFILE,
} from './demo';

// City Cargo backend. Empty = live login disabled, app runs on demo data.
export const API_BASE = '';
export const LIVE_READY = API_BASE.length > 0;

const LS = {
  token: 'cc_token',
  mode: 'cc_mode', // 'demo' | 'live'
};

export type Mode = 'demo' | 'live';

export function getMode(): Mode {
  const m = localStorage.getItem(LS.mode) as Mode;
  return LIVE_READY && m === 'live' ? 'live' : 'demo';
}
export function setMode(m: Mode) {
  localStorage.setItem(LS.mode, m);
}
export function getToken(): string | null {
  return localStorage.getItem(LS.token);
}
export function setToken(t: string | null) {
  if (t) localStorage.setItem(LS.token, t);
  else localStorage.removeItem(LS.token);
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json?.message || `Ошибка ${res.status}`, res.status);
  return (json?.data ?? json) as T;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---------------- Auth ---------------- */
export async function sendCode(phone: string): Promise<void> {
  if (getMode() === 'demo') { await wait(500); return; }
  await req('/v1/auth/send-code', { method: 'POST', body: JSON.stringify({ phone }) });
}

export async function verifyCode(phone: string, code: string): Promise<{ token: string; profile?: Profile }> {
  if (getMode() === 'demo') {
    await wait(500);
    setToken('demo-token');
    return { token: 'demo-token', profile: DEMO_PROFILE };
  }
  const data = await req<any>('/v1/auth/verify-code', {
    method: 'POST',
    body: JSON.stringify({ phone, code }),
  });
  const token = data.token || data.access_token;
  setToken(token);
  return { token, profile: data.user || data.profile };
}

export async function logout(): Promise<void> {
  try { if (getMode() === 'live') await req('/v1/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
  setToken(null);
}

/* ---------------- Data ---------------- */
export async function getProfile(): Promise<Profile> {
  if (getMode() === 'demo') { await wait(200); return DEMO_PROFILE; }
  const d = await req<any>('/v1/profile');
  return {
    name: d.name || d.full_name || 'Клиент',
    phone: d.phone || '',
    client_id: d.client_id || d.code || '',
    avatar: d.avatar || null,
  };
}

export async function getOrders(): Promise<Order[]> {
  if (getMode() === 'demo') { await wait(300); return DEMO_ORDERS; }
  const d = await req<any>('/v1/orders/history');
  const list = Array.isArray(d) ? d : d.items || d.orders || [];
  return list.map((o: any, i: number): Order => ({
    id: o.id ?? i,
    track_code: o.track_code || o.track || o.code || '—',
    created_at: o.created_at || o.date || new Date().toISOString(),
    status: o.status || 'received_china',
    status_label: o.status_label || o.status_text || 'Получено в Китае',
    weight: o.weight ?? null,
    volume: o.volume ?? o.cube ?? null,
    amount: Number(o.amount ?? o.sum ?? 0),
    currency: o.currency || 'TJS',
    paid: Boolean(o.paid ?? (o.payment_status === 'paid')),
  }));
}

export async function getTariffs(): Promise<Tariff[]> {
  if (getMode() === 'demo') { await wait(150); return DEMO_TARIFFS; }
  try {
    const d = await req<any>('/v1/tariffs');
    const list = Array.isArray(d) ? d : d.items || [];
    if (!list.length) return DEMO_TARIFFS;
    return list.map((t: any, i: number) => ({
      idx: i + 1, from: t.from ?? 0, to: t.to ?? null,
      price: Number(t.price ?? 0), currency: t.currency || 'USD',
    }));
  } catch { return DEMO_TARIFFS; }
}

export async function getWarehouses(): Promise<Warehouse[]> {
  if (getMode() === 'demo') { await wait(150); return DEMO_WAREHOUSES; }
  try {
    const d = await req<any>('/v1/warehouses');
    const list = Array.isArray(d) ? d : d.items || [];
    if (!list.length) return DEMO_WAREHOUSES;
    return list.map((w: any, i: number): Warehouse => ({
      id: w.id ?? i,
      name: w.name || 'Склад',
      address: w.address || '',
      cn_contact: w.cn_contact || w.contact || DEMO_WAREHOUSES[0].cn_contact,
      cn_phone: w.cn_phone || w.phone || DEMO_WAREHOUSES[0].cn_phone,
      cn_address: w.cn_address || w.china_address || DEMO_WAREHOUSES[0].cn_address,
    }));
  } catch { return DEMO_WAREHOUSES; }
}

export function calcDelivery(weight: number, tariffs: Tariff[]): number {
  const t = tariffs.find((x) => weight >= x.from && (x.to === null || weight < x.to)) || tariffs[tariffs.length - 1];
  return +(weight * t.price).toFixed(2);
}
