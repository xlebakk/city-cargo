import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Profile, Warehouse } from './types';
import { getMode, setMode as persistMode, getToken, setToken, getProfile, getWarehouses, type Mode } from './api';
import { DEMO_PROFILE } from './demo';
import { CheckCircle } from './icons';

export type Tab = 'home' | 'chat' | 'orders' | 'bonus' | 'options';
export type Page =
  | 'tariffs' | 'calc' | 'delivery' | 'lessons' | 'news'
  | 'referral' | 'pickup' | 'profile' | 'orderlist' | 'notifications';

interface Store {
  authed: boolean;
  mode: Mode;
  profile: Profile;
  warehouses: Warehouse[];
  pickup: Warehouse | null;
  tab: Tab;
  stack: Page[];
  login: (profile: Profile) => void;
  signOut: () => void;
  switchMode: (m: Mode) => void;
  setPickup: (w: Warehouse) => void;
  go: (tab: Tab) => void;
  push: (p: Page) => void;
  pop: () => void;
  toast: (t: string) => void;
  filter: string;
  setFilter: (f: string) => void;
}

const Ctx = createContext<Store>(null as any);
export const useStore = () => useContext(Ctx);

// preview helper: ?shot=home | ?shot=orders | ?shot=page:orderlist (desktop screenshots only)
const SHOT = import.meta.env.DEV ? new URLSearchParams(location.search).get('shot') : null;
const TABS: Tab[] = ['home', 'chat', 'orders', 'bonus', 'options'];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState<boolean>((!!getToken() && sessionStorage.getItem('cc-demo') === '1' && !location.search) || (!!SHOT && SHOT !== 'login'));
  const [mode, setModeState] = useState<Mode>(getMode());
  const [profile, setProfile] = useState<Profile>(DEMO_PROFILE);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [pickup, setPickupState] = useState<Warehouse | null>(null);
  const [tab, setTab] = useState<Tab>(SHOT && TABS.includes(SHOT as Tab) ? (SHOT as Tab) : 'home');
  const [stack, setStack] = useState<Page[]>(SHOT?.startsWith('page:') ? [SHOT.slice(5) as Page] : []);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const toastTimer = useRef<number>();

  useEffect(() => {
    if (!authed) return;
    getProfile().then(setProfile).catch(() => {});
    getWarehouses().then((w) => {
      setWarehouses(w);
      setPickupState((cur) => cur || w[0] || null);
    }).catch(() => {});
  }, [authed, mode]);

  const toast = (t: string) => {
    setToastMsg(t);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 1800);
  };

  const value: Store = {
    authed, mode, profile, warehouses, pickup, tab, stack,
    login: (p) => { sessionStorage.setItem('cc-demo', '1'); if (!getToken()) setToken('demo-token'); setModeState(getMode()); setProfile(p); setAuthed(true); },
    signOut: () => { setToken(null); setAuthed(false); setStack([]); setTab('home'); },
    switchMode: (m) => { persistMode(m); setModeState(m); setToken(null); setAuthed(false); setStack([]); setTab('home'); },
    setPickup: (w) => { setPickupState(w); },
    go: (t) => { setStack([]); setTab(t); },
    push: (p) => setStack((s) => [...s, p]),
    pop: () => setStack((s) => s.slice(0, -1)),
    toast,
    filter,
    setFilter,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {toastMsg && <div className="toast" role="status"><CheckCircle />{toastMsg}</div>}
    </Ctx.Provider>
  );
}
