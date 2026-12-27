import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { isAppleMobile, showInstallPrompt, useInstallVisible } from './pwa';
import { Chevron } from './icons';
import './install.css';

function InstallIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
    </svg>
  );
}

function Instructions() {
  if (isAppleMobile) return (
    <ol className="install-steps">
      <li>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9H5v12h14V9h-3M12 15V2m-4 4 4-4 4 4" /></svg>
        <span>В Safari нажмите <b>«Поделиться»</b>. Если кнопки нет, откройте меню страницы.</span>
      </li>
      <li>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M7 12h10M12 7v10" /></svg>
        <span>Выберите <b>«На экран „Домой“»</b> в списке действий.</span>
      </li>
      <li>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
        <span>Если видите <b>«Открыть как веб-приложение»</b>, включите этот режим. Нажмите <b>«Добавить»</b>.</span>
      </li>
    </ol>
  );
  const android = /Android/i.test(navigator.userAgent);
  const safari = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium/.test(navigator.userAgent);
  return (
    <p className="install-instructions">
      {android ? <>В Chrome откройте меню <b>⋮</b>, выберите <b>«Добавить на главный экран»</b> и нажмите <b>«Установить»</b>.</>
        : safari ? <>В Safari выберите <b>«Файл»</b>, затем <b>«Добавить в Dock»</b>.</>
        : <>Откройте сайт в Chrome или Edge. Нажмите значок установки в адресной строке либо выберите <b>«Установить City Cargo»</b> в меню браузера.</>}
    </p>
  );
}

export function InstallApp({ inOptions = false }: { inOptions?: boolean }) {
  const visible = useInstallVisible();
  const guide = useRef<HTMLDialogElement>(null);
  if (!visible) return null;
  async function install() {
    if (!(await showInstallPrompt())) guide.current?.showModal();
  }
  return (
    <>
      <button className={inOptions ? 'opt-item install-option' : 'btn-primary install-btn'} onClick={install}>
        {inOptions && <span className="opt-ico"><InstallIcon /></span>}
        <span className={inOptions ? 'opt-name' : undefined}>Установить приложение</span>
        {inOptions ? <span className="chev"><Chevron /></span> : <InstallIcon />}
      </button>
      <dialog ref={guide} className="install-guide" aria-labelledby="install-title"
        onClick={e => { if (e.target === e.currentTarget) guide.current?.close(); }}>
        <div className="install-panel">
          <div className="install-heading">
            <img src="./icons/city-180.png" alt="" width="52" height="52" />
            <h2 id="install-title">Установка City Cargo</h2>
            <button className="install-close" aria-label="Закрыть" onClick={() => guide.current?.close()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg>
            </button>
          </div>
          <Instructions />
          <button className="btn-primary" onClick={() => guide.current?.close()}>Понятно</button>
        </div>
      </dialog>
    </>
  );
}

export function PhoneQR() {
  const visible = useInstallVisible();
  if (!visible || isAppleMobile || /Android/i.test(navigator.userAgent)) return null;
  return (
    <div className="install-qr">
      <QRCodeSVG value={new URL('./', location.href).href} level="M" marginSize={4}
        size={111} fgColor="#0c1806" title="QR-код City Cargo" />
      <div><strong>Открыть на телефоне</strong><p>Наведите камеру на QR-код и откройте ссылку.</p></div>
    </div>
  );
}
