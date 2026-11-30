import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...p,
});

export const Box = (p: P) => (
  <svg {...base(p)}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
);
export const BoxFill = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2.2a2.6 2.6 0 0 0-1.3.35l-6.4 3.7A2.6 2.6 0 0 0 3 8.5v7a2.6 2.6 0 0 0 1.3 2.25l6.4 3.7a2.6 2.6 0 0 0 2.6 0l6.4-3.7A2.6 2.6 0 0 0 21 15.5v-7a2.6 2.6 0 0 0-1.3-2.25l-6.4-3.7A2.6 2.6 0 0 0 12 2.2Zm0 2 6.1 3.52L12 11.3 5.9 7.72 12 4.2Z"/></svg>
);
export const Chart = (p: P) => (
  <svg {...base(p)}><path d="M4 19V5"/><path d="m4 15 4-4 4 3 5-6"/><path d="M20 8v11H4"/></svg>
);
export const Calc = (p: P) => (
  <svg {...base(p)}><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h4"/></svg>
);
export const Car = (p: P) => (
  <svg {...base(p)}><path d="M5 17h14M3 12l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 7l2 5v4a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1v-4Z"/><path d="M3 12h18"/></svg>
);
export const Play = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9"/><path d="M10 9.2 15 12l-5 2.8V9.2Z" fill="currentColor" stroke="none"/></svg>
);
export const Mega = (p: P) => (
  <svg {...base(p)}><path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>
);
export const Gift = (p: P) => (
  <svg {...base(p)}><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M12 8S10.5 4 8 4a2 2 0 0 0 0 4h4ZM12 8s1.5-4 4-4a2 2 0 0 1 0 4h-4Z"/></svg>
);
export const GiftFill = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M11 8H4.5A1.5 1.5 0 0 0 3 9.5v1A1.5 1.5 0 0 0 4.5 12H11V8ZM13 8v4h6.5a1.5 1.5 0 0 0 1.5-1.5v-1A1.5 1.5 0 0 0 19.5 8H13ZM11 14H5v5a2 2 0 0 0 2 2h4v-7ZM13 14v7h4a2 2 0 0 0 2-2v-5h-6ZM8.3 3.2A2 2 0 0 0 8 7h3c-.5-1.6-1.5-3.4-2.7-3.8ZM15.7 3.2C14.5 3.6 13.5 5.4 13 7h3a2 2 0 0 0-.3-3.8Z"/></svg>
);
export const Gear = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 4.6 15H4.5a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V4.5a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.1a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/></svg>
);
export const GearFill = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2a2 2 0 0 0-2 2v.3a1.5 1.5 0 0 1-2.5 1L7.3 5A2 2 0 1 0 4.5 7.8l.2.2A1.5 1.5 0 0 1 3.7 10.5H3a2 2 0 1 0 0 4h.3a1.5 1.5 0 0 1 1 2.5l-.2.2A2 2 0 1 0 6.9 20l.2-.2a1.5 1.5 0 0 1 2.5 1v.2a2 2 0 1 0 4 0v-.3a1.5 1.5 0 0 1 2.5-1l.2.2a2 2 0 1 0 2.8-2.8l-.2-.2a1.5 1.5 0 0 1 1-2.5h.1a2 2 0 1 0 0-4h-.3a1.5 1.5 0 0 1-1-2.5l.2-.2A2 2 0 1 0 17.1 4l-.2.2a1.5 1.5 0 0 1-2.5-1V3a2 2 0 0 0-2-1Zm0 6.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z"/></svg>
);
export const Bell = (p: P) => (
  <svg {...base(p)}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Z"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
);
export const QR = (p: P) => (
  <svg {...base(p)}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v.01M17 21h.01M21 17v4h-4"/></svg>
);
export const Chat = (p: P) => (
  <svg {...base(p)}><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10Z"/><path d="M8 9h8M8 13h5"/></svg>
);
export const ChatFill = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M5 3a3 3 0 0 0-3 3v11.8c0 1.5 1.7 2.3 2.9 1.4L8 17.5h11a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H5Zm3 6h8a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2Zm0 4h5a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2Z"/></svg>
);
export const HomeI = (p: P) => (
  <svg {...base(p)}><path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9"/></svg>
);
export const HomeFill = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M11 2.6a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8.3V18a3 3 0 0 1-3 3h-2v-5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v5H6a3 3 0 0 1-3-3V8.3a2 2 0 0 1 1-1.7l7-4Z"/></svg>
);
export const Search = (p: P) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
);
export const Copy = (p: P) => (
  <svg {...base(p)}><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
);
export const Chevron = (p: P) => (
  <svg {...base(p)}><path d="m9 6 6 6-6 6"/></svg>
);
export const ChevLeft = (p: P) => (
  <svg {...base(p)}><path d="m15 6-6 6 6 6"/></svg>
);
export const ChevDown = (p: P) => (
  <svg {...base(p)}><path d="m6 9 6 6 6-6"/></svg>
);
export const Pin = (p: P) => (
  <svg {...base(p)}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
);
export const User = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
);
export const Globe = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>
);
export const Doc = (p: P) => (
  <svg {...base(p)}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>
);
export const Shield = (p: P) => (
  <svg {...base(p)}><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
);
export const Ban = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/></svg>
);
export const Star = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19l1-5.8L3.5 9.2l5.9-.9L12 3Z"/></svg>
);
export const Cart = (p: P) => (
  <svg {...base(p)}><path d="M3 4h2l2.4 12.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L21 8H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>
);
export const Clock = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
);
export const Inbox = (p: P) => (
  <svg {...base(p)}><path d="M4 13h4l1.5 3h5L16 13h4"/><path d="M5 13 7 4h10l2 9v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-5Z"/></svg>
);
export const DocDown = (p: P) => (
  <svg {...base(p)}><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M12 8v6m0 0-2.5-2.5M12 14l2.5-2.5"/></svg>
);
export const CheckCircle = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></svg>
);
export const XCircle = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/></svg>
);
export const AlertCircle = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16v.01"/></svg>
);
export const Plus = (p: P) => (
  <svg {...base(p)}><path d="M12 5v14M5 12h14"/></svg>
);
export const Send = (p: P) => (
  <svg {...base(p)}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg>
);
export const Clip = (p: P) => (
  <svg {...base(p)}><path d="M21 11.5 12.5 20a5 5 0 0 1-7-7l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.6 1.6 0 0 1-2.3-2.3l7.3-7.3"/></svg>
);
export const Share = (p: P) => (
  <svg {...base(p)}><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6"/></svg>
);
export const Wallet = (p: P) => (
  <svg {...base(p)}><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14h2"/></svg>
);
export const Users = (p: P) => (
  <svg {...base(p)}><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6"/></svg>
);
export const Ticket = (p: P) => (
  <svg {...base(p)}><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z"/><path d="M14 6v12"/></svg>
);
export const Radio = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 16.2a6 6 0 0 0 0-8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 19.1a10 10 0 0 0 0-14.2"/></svg>
);
export const Tag = (p: P) => (
  <svg {...base(p)}><path d="M3 11V5a2 2 0 0 1 2-2h6l9 9-8 8-9-9Z"/><circle cx="7.5" cy="7.5" r="1.3" fill="currentColor"/></svg>
);
export const ArrowRight = (p: P) => (
  <svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6"/></svg>
);
export const Phone = (p: P) => (
  <svg {...base(p)}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>
);
export const Lock = (p: P) => (
  <svg {...base(p)}><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
);
export const Zap = (p: P) => (
  <svg {...base(p)}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>
);
export const Check = (p: P) => (
  <svg {...base(p)}><path d="m5 12 5 5 9-10"/></svg>
);
export const Truck = (p: P) => (
  <svg {...base(p)}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>
);
