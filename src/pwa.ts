import { useSyncExternalStore } from 'react';

type InstallPrompt = Event & {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const native = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } })
  .Capacitor?.isNativePlatform?.() === true;
const standalone = window.matchMedia('(display-mode: standalone)');
const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone;
export const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let prompt: InstallPrompt | undefined;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(fn => fn());

if (!native) {
  // This can fire before React mounts or while a different tab of the app is open.
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event as InstallPrompt;
    installed = false;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    prompt = undefined;
    notify();
  });
  standalone.addEventListener?.('change', notify);
  if (import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .catch(error => console.warn('Офлайн-режим недоступен', error));
  }
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function useInstallVisible() {
  return useSyncExternalStore(subscribe, () => !(native || installed || standalone.matches || iosStandalone));
}

export async function showInstallPrompt() {
  const current = prompt;
  if (!current) return false;
  prompt = undefined;
  try {
    await current.prompt();
    const choice = await current.userChoice;
    if (choice.outcome === 'accepted') {
      installed = true;
      notify();
    }
    return true;
  } catch {
    return false;
  }
}
