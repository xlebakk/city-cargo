import type { ReactNode } from 'react';
import { useStore } from './store';
import { ChevLeft } from './icons';

export function PageHead({ title }: { title: string }) {
  const { pop } = useStore();
  return (
    <div className="page-head">
      <h1 className="page-title">{title}</h1>
      <button className="back-btn" onClick={pop} aria-label="Назад"><ChevLeft /></button>
    </div>
  );
}

export function Hero({ color, icon, title, sub, count, countLabel }: {
  color: 'green' | 'blue' | 'purple';
  icon: ReactNode; title: string; sub: string; count?: number | string; countLabel?: string;
}) {
  return (
    <div className={`hero ${color}`}>
      <div className="hero-ico">{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h2>{title}</h2>
        <p>{sub}</p>
      </div>
      {count !== undefined && <div className="count">{count}{countLabel && <small>{countLabel}</small>}</div>}
    </div>
  );
}

export function Avatar({ name, size }: { name: string; size?: number }) {
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="avatar-ring" style={size ? { width: size, height: size } : undefined}>
      <div style={size ? { fontSize: size * 0.38 } : undefined}>{initials || 'C'}</div>
    </div>
  );
}

export function Loader() {
  return <div className="center-load"><div className="spinner" /></div>;
}

export function SourceBanner() {
  const { mode } = useStore();
  if (mode === 'live') return null;
  return (
    <div className="src-banner">
      <span className="pulse" /> Демо-режим · <b>данные для показа</b>
    </div>
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
