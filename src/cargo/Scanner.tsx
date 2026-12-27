import { useEffect, useRef, useState } from 'react';
import { XCircle } from '../icons';
import { normalizeCode, validBarcode } from './price';

type Props = { customer: boolean; onCode: (text: string) => void; close: () => void };

function frame(source: HTMLVideoElement | HTMLImageElement, canvas: HTMLCanvasElement) {
  const w = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const h = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
  const scale = Math.min(1, (source instanceof HTMLVideoElement ? 1080 : 2048) / Math.max(w, h));
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export default function Scanner({ customer, onCode, close }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [hint, setHint] = useState('Запускаем камеру…');
  const [isLive, setLive] = useState(false);
  const [reading, setReading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const generation = useRef(0);
  const stop = useRef(() => {});

  function accept(values: string[]) {
    if (values.length !== 1) {
      if (values.length) setHint('В кадре несколько кодов. Оставьте только один.');
      return false;
    }
    const code = customer ? normalizeCode(values[0]) : values[0];
    if (customer ? !/^CC\d{7}$/.test(code) : !validBarcode(code)) {
      setHint(customer ? 'Покажите QR-код из кабинета покупателя.' : 'Наведите камеру на штрихкод товара.');
      return false;
    }
    stop.current();
    onCode(code);
    return true;
  }

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const current = ++generation.current;
    const canvas = document.createElement('canvas');
    let stream: MediaStream | undefined;
    let timeout: number;
    const stale = () => generation.current !== current;
    const release = () => stream?.getTracks().forEach(track => track.stop());
    function halt() {
      window.clearTimeout(timeout);
      release();
      if (!stale()) generation.current++;
    }
    stop.current = halt;
    const hidden = () => { if (document.hidden) { halt(); close(); } };
    document.addEventListener('visibilitychange', hidden);
    async function open() {
      const element = video.current!;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 }, height: { ideal: 1200 } }, audio: false,
        });
        if (stale()) return release();
        element.srcObject = stream;
        await element.play();
        if (stale()) return release();
        setLive(true);
        setHint(customer ? 'Покажите QR-код покупателя.' : 'Поместите один штрихкод в кадр.');
      } catch {
        release();
        if (!stale()) setHint('Камера недоступна. Разрешите доступ в браузере, выберите фото или введите код вручную.');
        return;
      }
      try {
        const { decode } = await import('./decoder');
        while (!stale()) {
          if (element.readyState >= 2 && element.videoWidth) {
            const results = await decode(frame(element, canvas), customer);
            if (stale() || accept(results)) return;
          }
          await new Promise<void>(resolve => { timeout = window.setTimeout(resolve, 160); });
        }
      } catch {
        if (!stale()) { setLive(false); setHint('Не удалось запустить сканер. Введите код вручную.'); halt(); }
      }
    }
    void open();
    return () => {
      halt();
      document.removeEventListener('visibilitychange', hidden);
      modal.close();
    };
  }, []);

  async function photo(file: File) {
    stop.current();
    const current = ++generation.current;
    setLive(false); setReading(true); setHint('Читаем код…');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const { decode } = await import('./decoder');
      const results = await decode(frame(image, document.createElement('canvas')), customer);
      if (current !== generation.current) return;
      if (!results.length) setHint('Код не найден. Снимите этикетку ближе, без бликов.');
      else accept(results);
    } catch {
      if (current === generation.current) setHint('Не удалось прочитать фото. Попробуйте другое.');
    } finally {
      URL.revokeObjectURL(url);
      if (current === generation.current) setReading(false);
    }
  }

  return (
    <dialog className="scan-dialog" ref={dialog} aria-label="Сканер" onCancel={close}>
      <div className="cc-row">
        <h2>{customer ? 'QR-код клиента' : 'Сканер штрихкода'}</h2>
        <button onClick={close} aria-label="Закрыть сканер"><XCircle /></button>
      </div>
      <div className={'scan-view' + (isLive ? ' live' : '')}>
        <video ref={video} muted playsInline autoPlay />
      </div>
      <p role="status">{hint}</p>
      <input hidden type="file" accept="image/*" ref={input} onChange={e => {
        const file = e.currentTarget.files?.[0];
        if (file) void photo(file);
        e.currentTarget.value = '';
      }} />
      <button className="btn-primary" disabled={reading} onClick={() => input.current?.click()}>Выбрать фото</button>
      <button className="cc-secondary" onClick={close}>Ввести вручную</button>
    </dialog>
  );
}
