import { useEffect, useRef, useState } from 'react';
import { DEMO_CHAT } from '../demo';
import type { ChatMessage } from '../types';
import { Clip, Send } from '../icons';
import mark from '../assets/mark-white.png';

const QUICK = ['Где моя посылка?', 'Сроки доставки', 'Как оплатить?', 'Адрес склада'];

function now() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>(DEMO_CHAT);
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = (value?: string) => {
    const t = (value ?? text).trim();
    if (!t) return;
    setMessages((m) => [...m, { id: Date.now(), text: t, mine: true, time: now() }]);
    setText('');
    setTimeout(() => {
      setMessages((m) => [...m, { id: Date.now() + 1, text: 'Спасибо! Оператор City Cargo ответит в течение нескольких минут.', mine: false, time: now() }]);
    }, 900);
  };

  return (
    <div className="screen" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="chat-head glass">
        <div className="ch"><img src={mark} alt="" /></div>
        <div>
          <h3>Поддержка City Cargo</h3>
          <p>Онлайн · отвечаем за 5 минут</p>
        </div>
      </div>

      <div className="chat-body">
        <span className="chat-day">Сегодня</span>
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.mine ? 'out' : 'in'}`}>
            {m.text}
            <div className="t">{m.time}</div>
          </div>
        ))}
        {messages.length <= 1 && (
          <div className="quick-replies">
            {QUICK.map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}
          </div>
        )}
        <div ref={end} />
      </div>

      <div className="chat-input">
        <div className="box">
          <Clip />
          <input
            placeholder="Сообщение…" value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
          />
        </div>
        <button className={`send ${text.trim() ? 'active' : ''}`} onClick={() => send()}><Send /></button>
      </div>
    </div>
  );
}
