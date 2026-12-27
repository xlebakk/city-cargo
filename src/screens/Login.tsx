import { useRef, useState } from 'react';
import { useStore } from '../store';
import { sendCode, verifyCode, setMode, ApiError, LIVE_READY } from '../api';
import { DEMO_PROFILE } from '../demo';
import { ArrowRight } from '../icons';
import { InstallApp, PhoneQR } from '../InstallApp';
import { useInstallVisible } from '../pwa';
import mark from '../assets/mark-white.png';

export default function Login() {
  const showInstall = useInstallVisible();
  const { login } = useStore();
  const [showPhone, setShowPhone] = useState(false);
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState(['', '', '', '']);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const cellRefs = useRef<(HTMLInputElement | null)[]>([]);

  const mode = LIVE_READY ? 'live' : 'demo';
  const fullPhone = `+992${phone.replace(/\D/g, '')}`;

  const submitPhone = async () => {
    if (busy) return;
    const digits = phone.replace(/\D/g, '');
    if (mode === 'live' && digits.length < 9) { setErr('Введите номер полностью'); return; }
    setBusy(true); setErr('');
    try {
      await sendCode(fullPhone);
      setStep('code');
      setTimeout(() => cellRefs.current[0]?.focus(), 100);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Не удалось отправить код');
    } finally { setBusy(false); }
  };

  const onCell = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1);
    const next = [...code]; next[i] = d; setCode(next);
    if (d && i < 3) cellRefs.current[i + 1]?.focus();
    if (next.every((x) => x)) submitCode(next.join(''));
  };

  const submitCode = async (c: string) => {
    if (busy || c.length !== 4) return;
    setBusy(true); setErr('');
    try {
      const { profile } = await verifyCode(fullPhone, c);
      login(profile || DEMO_PROFILE);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Неверный код');
      setCode(['', '', '', '']);
      cellRefs.current[0]?.focus();
    } finally { setBusy(false); }
  };

  return (
    <main className="login">
      <div className="brand">
        <div className="brand-lockup">
          <div className="logo-box"><img src={mark} alt="" /></div>
          <div className="wordmark">CITY<span>CARGO</span></div>
        </div>
        <div className="brand-copy">
          <h1>Доставка<br />из Китая</h1>
          <p className="sub">Рассчитывайте стоимость и отслеживайте посылки в одном приложении.</p>
        </div>
        <div className="brand-route">
          <span>Китай</span><span className="route-line" aria-hidden="true" /><span>Душанбе</span>
        </div>
      </div>

      <div className="form">
        {step === 'phone' && !showPhone ? (
          <>
            <h2>Личный кабинет</h2>
            <p className="desc">Получайте чеки за доставку и проверяйте вес каждого отправления.</p>
            <div className="cc-login-links">
              <a href="/?cabinet" className="btn-primary">Войти</a>
              <a href="/?cabinet=new" className="open-demo">Создать кабинет</a>
            </div>
            {showInstall && <InstallApp />}
            <div className="login-actions">
              <button className="link" onClick={() => { setMode('demo'); login(DEMO_PROFILE); }}>Открыть демо</button>
              <button className="link" onClick={() => { setMode(mode); setShowPhone(true); }}>Тестовый вход</button>
            </div>
            <PhoneQR />
          </>
        ) : step === 'phone' ? (
          <>
            <h2>Вход в аккаунт</h2>
            <p className="desc">{mode === 'demo' ? 'Тестовый вход без SMS. Можно ввести любые цифры.' : 'Мы отправим SMS с кодом подтверждения.'}</p>
            <label className="field-label" htmlFor="login-phone">Номер телефона</label>
            <div className="phone-field">
              <span className="cc">+992</span>
              <input
                id="login-phone" type="tel" inputMode="numeric" autoComplete={mode === 'demo' ? 'off' : 'tel-national'}
                placeholder="00 000 00 00" value={phone} disabled={busy}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitPhone()}
              />
            </div>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn-primary" onClick={submitPhone} disabled={busy}>
              {busy ? <><span className="spinner" /> Получаем код</> : <>Получить код <ArrowRight /></>}
            </button>
            <div className="login-actions">
              <button className="link" disabled={busy} onClick={() => { setShowPhone(false); setErr(''); }}>К демонстрации</button>
            </div>
          </>
        ) : (
          <>
            <h2>{mode === 'demo' ? 'Тестовый код' : 'Код из SMS'}</h2>
            <p className="desc">{mode === 'demo' ? 'Введите любые четыре цифры.' : `Отправили на ${fullPhone}`}</p>
            <div className="otp-row">
              {code.map((v, i) => (
                <input
                  key={i} ref={(el) => (cellRefs.current[i] = el)} className="otp-cell"
                  inputMode="numeric" value={v} readOnly={busy} aria-label={`Цифра ${i + 1}`}
                  onChange={(e) => onCell(i, e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Backspace' && !code[i] && i > 0) cellRefs.current[i - 1]?.focus(); }}
                />
              ))}
            </div>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn-primary" onClick={() => submitCode(code.join(''))} disabled={busy || code.some((v) => !v)}>
              {busy ? <><span className="spinner" /> Проверяем код</> : 'Подтвердить'}
            </button>
            <div className="login-actions">
              <button className="link" disabled={busy} onClick={() => { setStep('phone'); setCode(['', '', '', '']); setErr(''); }}>Изменить номер</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
