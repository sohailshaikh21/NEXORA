import { useState, useRef, useEffect } from 'react';
import {
  Search, Bell, ChevronDown, Home, ChartNoAxesColumn, BellRing, MessageCircle,
  UserRound, Settings, ShieldCheck, Moon, Minus, Square, X, Plus, Send, Clock3,
  Coffee, Target, Lightbulb, Wrench, LockKeyhole, Info, Flower2, Smile, Check,
} from 'lucide-react';
import './chat.css';

const chats = [
  { title: 'Feeling stressed', date: 'Today', time: '10:24 AM' },
  { title: 'Need focus tips', date: 'Yesterday', time: '09:17 PM' },
  { title: 'Eye strain help', date: 'Mon', time: '08:32 PM' },
  { title: 'Sleep and breaks', date: 'Sun', time: '07:45 PM' },
];

const DISTRESS = /(stress|anxious|anxiety|overwhelm|sad|hopeless|panic|depress|cry|drained|burnt out|burnout|worthless|alone|lonely)/i;

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-chat" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" />
          <stop offset="0.5" stopColor="#9a5bff" />
          <stop offset="1" stopColor="#5423d4" />
        </linearGradient>
      </defs>
      <path d="M50 4C31 25 37 49 50 66C63 49 69 25 50 4Z" fill="url(#petal-chat)" />
      <path d="M22 22C13 44 25 61 48 70C48 48 39 31 22 22Z" fill="url(#petal-chat)" />
      <path d="M78 22C87 44 75 61 52 70C52 48 61 31 78 22Z" fill="url(#petal-chat)" />
      <path d="M7 44C8 61 24 74 47 76C38 58 25 47 7 44Z" fill="#8b4df0" />
      <path d="M93 44C92 61 76 74 53 76C62 58 75 47 93 44Z" fill="#8b4df0" />
      <path d="M50 44C39 57 42 69 50 80C58 69 61 57 50 44Z" fill="#f2eaff" opacity=".95" />
    </svg>
  );
}

function Avatar({ className = 'avatar' }: { className?: string }) {
  const [imgOk, setImgOk] = useState(true);
  if (imgOk) {
    return (
      <img
        className={className}
        src="/avatar-maryam.jpg"
        alt="Profile"
        onError={() => setImgOk(false)}
      />
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className} aria-label="Profile">
      <defs>
        <clipPath id="avclip-chat"><circle cx="40" cy="40" r="39" /></clipPath>
        <linearGradient id="skin-chat" x2="0" y2="1">
          <stop stopColor="#f6c7a9" /><stop offset="1" stopColor="#d98f70" />
        </linearGradient>
      </defs>
      <g clipPath="url(#avclip-chat)">
        <rect width="80" height="80" fill="#e6d9f4" />
        <path d="M10 80Q10 52 40 50Q70 52 70 80" fill="#29375c" />
        <path d="M18 31Q14 3 41 5Q68 7 63 39L59 55H21Z" fill="#2b1c21" />
        <ellipse cx="40" cy="35" rx="19" ry="24" fill="url(#skin-chat)" />
        <path d="M21 32Q21 7 43 9Q61 10 61 31Q49 22 37 23Q29 29 21 32" fill="#2b1c21" />
        <path d="M31 37h5m9 0h5" stroke="#3a2530" strokeWidth="2" strokeLinecap="round" />
        <path d="M36 48q4 4 9 0" fill="none" stroke="#a64f53" strokeWidth="2" strokeLinecap="round" />
        <path d="M28 60l12 12 12-12" fill="#f5f1f8" />
      </g>
    </svg>
  );
}

function Robot({ size = 44 }: { size?: number }) {
  const [imgOk, setImgOk] = useState(true);
  if (imgOk) {
    return (
      <img
        src="/assistant-robot.png"
        alt="NEXORA Assistant"
        width={size}
        height={size}
        style={{ objectFit: 'contain', borderRadius: 12 }}
        onError={() => setImgOk(false)}
      />
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 96" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rb-chat-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e8dcff" />
        </linearGradient>
        <linearGradient id="rb-chat-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c1c6e" />
          <stop offset="1" stopColor="#1a1147" />
        </linearGradient>
        <radialGradient id="rb-chat-eye" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#b6f7ff" />
          <stop offset="1" stopColor="#56b8ff" />
        </radialGradient>
      </defs>
      <path d="M50 8v9" stroke="#7a4be8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="6" r="4.5" fill="#9a5bff" stroke="#fff" strokeWidth="2" />
      <rect x="20" y="18" width="60" height="44" rx="20" fill="url(#rb-chat-body)" stroke="#7c4be6" strokeWidth="2.8" />
      <rect x="27" y="26" width="46" height="28" rx="14" fill="url(#rb-chat-screen)" />
      <circle cx="40" cy="38" r="4.5" fill="url(#rb-chat-eye)" />
      <circle cx="60" cy="38" r="4.5" fill="url(#rb-chat-eye)" />
      <path d="M45 45c3 2.5 7 2.5 10 0" stroke="#b39bff" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="14" y="32" width="7" height="14" rx="3.5" fill="#9a5bff" />
      <rect x="79" y="32" width="7" height="14" rx="3.5" fill="#9a5bff" />
      <rect x="28" y="62" width="44" height="26" rx="13" fill="url(#rb-chat-body)" stroke="#7c4be6" strokeWidth="2.8" />
      <path d="M50 72.5c-1.8-2-5.5-2-5.5 1.3 0 2.3 3 4.2 5.5 6 2.5-1.8 5.5-3.7 5.5-6 0-3.3-3.7-3.3-5.5-1.3Z" fill="#b794f4" />
    </svg>
  );
}

type ChatMsg = {
  id: number;
  side: 'user' | 'assistant';
  text: string;
  time: string;
  chips?: string[];
};

const initialMessages: ChatMsg[] = [
  { id: 1, side: 'user', text: 'I feel drained after long hours of work.', time: '10:20 AM' },
  {
    id: 2,
    side: 'assistant',
    text: "I'm sorry you're feeling that way. Your data shows 2h 40m of unbroken focus today. A 5-minute walk could help.",
    time: '10:21 AM',
    chips: ['Start 5-min break', 'Set a reminder'],
  },
  { id: 3, side: 'user', text: 'I also feel very stressed lately.', time: '10:23 AM' },
  {
    id: 4,
    side: 'assistant',
    text: 'Thank you for sharing. If this feeling continues, talking to a counsellor or someone you trust can really help. Would you like a short breathing exercise now?',
    time: '10:24 AM',
    chips: ['Breathing exercise', 'Find support resources'],
  },
];

function nowTime() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function replyFor(text: string): { text: string; chips?: string[] } {
  if (DISTRESS.test(text)) {
    return {
      text: 'Thank you for sharing. If this feeling continues, please consider talking to a professional or someone you trust. I am here with a short breathing exercise whenever you are ready.',
      chips: ['Breathing exercise', 'Find support resources'],
    };
  }
  if (/focus|distract/i.test(text)) {
    return {
      text: 'Try a 25-minute focus block with notifications muted. I can remind you to take a short break afterward.',
      chips: ['Start 5-min break', 'Set a reminder'],
    };
  }
  if (/eye/i.test(text)) {
    return {
      text: 'Try the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds. Shall I add an eye-rest reminder?',
      chips: ['Set a reminder', 'Take a break'],
    };
  }
  if (/tired|energy|low/i.test(text)) {
    return {
      text: 'Low energy often improves with a short walk, some water, and a few deep breaths. Want to try a 2-minute breathing exercise?',
      chips: ['Breathing exercise', 'Take a break'],
    };
  }
  return {
    text: 'I hear you. Based on your day, a short break and a glass of water could help. Want to set a quick reminder?',
    chips: ['Set a reminder', 'Take a break'],
  };
}

interface ChatProps {
  onNavigate?: (screen: string) => void;
}

export default function ChatScreen({ onNavigate }: ChatProps) {
  const [selected, setSelected] = useState('Feeling stressed');
  const [dark, setDark] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>(initialMessages);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [chatQuery, setChatQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const navItems = [
    [Home, 'Home'],
    [ChartNoAxesColumn, 'Analytics'],
    [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'],
    [UserRound, 'Profile'],
    [Settings, 'Settings'],
  ] as const;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (text?: string) => {
    const clean = (text ?? input).trim();
    if (!clean) return;
    const time = nowTime();
    const userMsg: ChatMsg = { id: Date.now(), side: 'user', text: clean, time };
    const reply = replyFor(clean);
    const botMsg: ChatMsg = {
      id: Date.now() + 1,
      side: 'assistant',
      text: reply.text,
      time,
      chips: reply.chips,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const newChat = () => {
    setMessages([
      {
        id: Date.now(),
        side: 'assistant',
        text: 'Hi! I am your NEXORA Assistant. How are you feeling right now?',
        time: nowTime(),
        chips: ['I feel stressed', 'I need focus', 'Eye strain', 'Low energy'],
      },
    ]);
    setSelected('New chat');
  };

  const filteredChats = chats.filter((c) =>
    c.title.toLowerCase().includes(chatQuery.toLowerCase())
  );

  return (
    <div className={'chat-page ' + (dark ? 'is-dark' : '')}>
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="mac-dots"><i /><i /><i /></div>
        <div className="brand">
          <Lotus />
          <b>NEXORA</b>
          <span>Breathe - Focus - Thrive</span>
        </div>
        <nav>
          {navItems.map(([I, n]) => (
            <div
              key={n}
              className={'navitem ' + (n === 'Chat' ? 'active' : '')}
              onClick={() => onNavigate?.(n)}
              role="button"
              tabIndex={0}
            >
              <I size={22} strokeWidth={2.4} />
              <span>{n}</span>
              {n === 'Reminders' && <em>2</em>}
            </div>
          ))}
        </nav>
        <div className="privacy">
          <div className="privacy-shield"><ShieldCheck size={19} color="#fff" strokeWidth={2.6} /></div>
          <div>
            <b>Data stays on this device - encrypted</b>
            <p>No keystrokes or screenshots recorded.</p>
          </div>
        </div>
        <button className="dark-toggle" type="button" onClick={() => setDark(!dark)}>
          <Moon size={19} color="#ffe26a" fill="#ffe26a" />
          <span>Dark Mode</span>
          <i />
        </button>
      </aside>

      {/* MAIN */}
      <main className="main">
        <div className="an-topbar">
          <div className="search">
            <Search size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anything...  (Ctrl + K)"
            />
          </div>
          <div className="topright">
            <div className="bell-wrap">
              <Bell size={24} />
              <b className="badge">2</b>
            </div>
            <Avatar className="avatar" />
            <ChevronDown size={18} />
            <div className="win-controls" aria-hidden="true">
              <button type="button" tabIndex={-1}><Minus size={14} /></button>
              <button type="button" tabIndex={-1}><Square size={12} /></button>
              <button type="button" tabIndex={-1}><X size={14} /></button>
            </div>
          </div>
        </div>

        <div className="ch-header-row">
          <div className="heading">
            <h1>Chat</h1>
            <p>Your wellness companion, here whenever you need it</p>
          </div>
          <div className="quote">A calm mind<br />creates a happy life ♡</div>
          <button type="button" className="new-chat-btn" onClick={newChat}>
            <Plus size={20} /> New Chat
          </button>
        </div>

        <div className="chat-layout">
          {/* Recent Chats */}
          <section className="glass ch-panel recent-panel">
            <header>
              <div><Clock3 size={22} color="#7431df" strokeWidth={2.4} /><b>Recent Chats</b></div>
            </header>
            <label className="chat-search">
              <Search size={17} />
              <input
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                placeholder="Search chats..."
              />
            </label>
            <div className="chat-items">
              {filteredChats.map((c) => (
                <button
                  type="button"
                  key={c.title}
                  className={'chat-item ' + (selected === c.title ? 'active' : '')}
                  onClick={() => setSelected(c.title)}
                >
                  <span className="chat-bubble"><MessageCircle size={20} fill="currentColor" /></span>
                  <span className="chat-meta">
                    <strong>{c.title}</strong>
                    <small>{c.date}</small>
                  </span>
                  <time>{c.time}</time>
                </button>
              ))}
            </div>
          </section>

          {/* Conversation */}
          <section className="glass ch-panel conversation">
            <header className="assistant-head">
              <div className="robot-wrap"><Robot size={48} /></div>
              <div className="assistant-title">
                <b>NEXORA Assistant</b>
                <span className="disclaimer">
                  <Info size={13} /> General wellness support, not medical advice.
                </span>
              </div>
              <span className="online"><i /> Online</span>
            </header>

            <div className="messages" ref={scrollRef}>
              {messages.map((m) => (
                <div key={m.id} className={'msg-row ' + m.side}>
                  {m.side === 'assistant' && (
                    <div className="msg-avatar"><Robot size={34} /></div>
                  )}
                  <div className="msg-content">
                    <div className="bubble">{m.text}</div>
                    <time>{m.time}</time>
                    {m.chips && (
                      <div className="msg-chips">
                        {m.chips.map((chip) => (
                          <button key={chip} type="button" onClick={() => sendMessage(chip)}>
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {m.side === 'user' && (
                    <div className="user-icon"><UserRound size={22} fill="currentColor" /></div>
                  )}
                </div>
              ))}
            </div>

            <div className="quick-tags">
              {['I feel stressed', 'I need focus', 'Eye strain', 'Low energy'].map((t) => (
                <button key={t} type="button" onClick={() => sendMessage(t)}>
                  <Check size={13} strokeWidth={3} /> {t}
                </button>
              ))}
            </div>

            <form
              className="composer"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
              />
              <button type="submit" aria-label="Send message">
                <Send size={21} fill="#fff" />
              </button>
            </form>

            <div className="stored">
              <LockKeyhole size={13} fill="currentColor" /> Chats are stored only on this device.
            </div>
          </section>

          {/* Right rail */}
          <div className="right-rail">
            <section className="glass ch-panel insights-panel">
              <header>
                <div><Lightbulb size={22} color="#f0b417" fill="#f0b417" /><b>Your Insights Today</b></div>
              </header>
              <div className="insight-row">
                <span className="ins-ic purple"><Clock3 size={19} strokeWidth={2.4} /></span>
                <span className="ins-label">Screen time</span>
                <strong>5h 20m</strong>
              </div>
              <div className="insight-row">
                <span className="ins-ic teal"><Coffee size={19} strokeWidth={2.4} /></span>
                <span className="ins-label">Breaks taken</span>
                <strong>7 of 9</strong>
              </div>
              <div className="insight-row">
                <span className="ins-ic green"><Target size={19} strokeWidth={2.4} /></span>
                <span className="ins-label">Current state</span>
                <strong className="focus-pill">Focus</strong>
              </div>
            </section>

            <section className="glass ch-panel tools-panel">
              <header>
                <div><Wrench size={21} color="#7431df" strokeWidth={2.4} /><b>Quick Tools</b></div>
              </header>
              <div className="tools-list">
                <button type="button" className="tool-btn" onClick={() => sendMessage('Breathing exercise')}>
                  <span><Flower2 size={22} /></span>Breathing Exercise
                </button>
                <button type="button" className="tool-btn" onClick={() => sendMessage('Mood check-in')}>
                  <span><Smile size={22} /></span>Mood Check-In
                </button>
                <button type="button" className="tool-btn" onClick={() => sendMessage('Take a break')}>
                  <span><Coffee size={22} /></span>Take a Break
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}