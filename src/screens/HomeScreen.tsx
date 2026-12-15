import { useMemo, useState, type ReactNode } from 'react';
import {
  Home,
  BarChart3,
  Bell,
  MessageCircle,
  UserRound,
  Settings,
  Search,
  ChevronDown,
  ChevronRight,
  Clock3,
  Coffee,
  Flame,
  Star,
  CalendarDays,
  Eye,
  Droplet,
  Footprints,
  Heart,
  ShieldCheck,
  Moon,
  ArrowRight,
  Send,
  Check,
  Sparkles,
  Trophy,
  Minus,
  Square,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './home.css';

const trend = [12, 15, 13, 19, 22, 18, 24, 20, 25, 23, 29, 35].map((v, i) => ({ i, v }));

const rhythm = [
  { t: '9 AM', f: 42, i: 20 },
  { t: '10 AM', f: 45, i: 14 },
  { t: '11 AM', f: 31, i: 27 },
  { t: '12 PM', f: 37, i: 20 },
  { t: '1 PM', f: 46, i: 14 },
  { t: '2 PM', f: 42, i: 20 },
  { t: '3 PM', f: 36, i: 27 },
  { t: '4 PM', f: 47, i: 16 },
  { t: '5 PM', f: 41, i: 23 },
  { t: '6 PM', f: 30, i: 16 },
];

type Reminder = {
  id: number;
  title: string;
  detail: string;
  time: string;
  kind: string;
  done?: boolean;
};

const initial: Reminder[] = [
  { id: 1, title: 'Eye Rest', detail: '20-20-20 rule · 2 min', time: '11:30 AM', kind: 'eye' },
  { id: 2, title: 'Hydration', detail: 'Drink water', time: '01:00 PM', kind: 'water' },
  { id: 3, title: 'Movement', detail: 'Take a short walk', time: '03:00 PM', kind: 'move' },
  { id: 4, title: 'Mindful Check-in', detail: 'How are you feeling?', time: '05:00 PM', kind: 'mind' },
];

function Lotus() {
  return (
    <div className="lotus">
      <i /><i /><i /><i /><i />
    </div>
  );
}

function Trend({ tone }: { tone: string }) {
  return (
    <div className={'trend ' + tone}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trend}>
          <Area type="monotone" dataKey="v" stroke="currentColor" strokeWidth={2.5} fill="none" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function Metric({
  title,
  value,
  change,
  icon,
  tone,
  bars = false,
}: {
  title: string;
  value: string;
  change?: string;
  icon: ReactNode;
  tone: string;
  bars?: boolean;
}) {
  return (
    <article className="glass metric">
      <div className={'metric-icon ' + tone}>{icon}</div>
      <div>
        <small>{title}</small>
        <strong>
          {value} {change && <em>{change}</em>}
        </strong>
      </div>
      {bars ? (
        <div className="bars">
          {[18, 25, 35, 48, 62, 77, 90].map((n, i) => (
            <i key={i} style={{ height: n + '%' }} />
          ))}
        </div>
      ) : (
        <Trend tone={tone} />
      )}
    </article>
  );
}

function RIcon({ kind }: { kind: string }) {
  if (kind === 'eye') return <Eye />;
  if (kind === 'water') return <Droplet />;
  if (kind === 'move') return <Footprints />;
  return <Heart />;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

interface HomeScreenProps {
  userName?: string;
}

export default function HomeScreen({ userName }: HomeScreenProps) {
  const displayName = userName?.trim() || 'there';
  const initialChar = displayName.charAt(0).toUpperCase();

  const [active, setActive] = useState('Home');
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState(initial);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [snoozed, setSnoozed] = useState(false);
  const [notice, setNotice] = useState(false);

  const visible = useMemo(
    () =>
      items.filter((x) =>
        (x.title + ' ' + x.detail).toLowerCase().includes(query.toLowerCase())
      ),
    [items, query]
  );

  const send = () => {
    if (message.trim()) {
      setChat([...chat, message.trim()]);
      setMessage('');
    }
  };

  return (
    <main className={'home-shell ' + (dark ? 'dark' : '')}>
      <div className="mountains" />

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="dots">
          <i /><i /><i />
        </div>
        <div className="brand">
          <Lotus />
          <b>NEXORA</b>
          <small>Breathe - Focus - Thrive</small>
        </div>
        <nav>
          {[
            { n: 'Home', i: <Home /> },
            { n: 'Analytics', i: <BarChart3 /> },
            { n: 'Reminders', i: <Bell />, badge: '2' },
            { n: 'Chat', i: <MessageCircle /> },
            { n: 'Profile', i: <UserRound /> },
            { n: 'Settings', i: <Settings /> },
          ].map((x) => (
            <button
              key={x.n}
              className={active === x.n ? 'selected' : ''}
              onClick={() => setActive(x.n)}
            >
              {x.i}
              <span>{x.n}</span>
              {x.badge && <b className="badge">{x.badge}</b>}
            </button>
          ))}
        </nav>
        <div className="privacy">
          <ShieldCheck />
          <p>
            <b>Data stays on this device - encrypted.</b>
            <small>No keystrokes or screenshots recorded.</small>
          </p>
        </div>
        <button className="dark-toggle" onClick={() => setDark(!dark)}>
          <Moon />
          Dark Mode
          <i className={dark ? 'switch on' : 'switch'}>
            <b />
          </i>
        </button>
      </aside>

      {/* MAIN */}
      <section className="main">
        <header>
          <label className="search">
            <Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search anything...  (Ctrl + K)"
            />
          </label>
          <div className="header-actions">
            <button className="bell" onClick={() => setNotice(!notice)}>
              <Bell />
              <b>2</b>
            </button>
            <button className="user" onClick={() => setActive('Profile')}>
              <span>{initialChar}</span>
              <ChevronDown />
            </button>
            <div className="win-controls" aria-hidden="true">
              <button type="button" tabIndex={-1}><Minus size={14} /></button>
              <button type="button" tabIndex={-1}><Square size={11} /></button>
              <button type="button" tabIndex={-1}><X size={14} /></button>
            </div>
            {notice && (
              <div className="popover">
                <b>Notifications</b>
                <p>Two wellness updates need your attention.</p>
              </div>
            )}
          </div>
        </header>

        <div className="welcome">
          <div>
            <h1>
              {getGreeting()}, {displayName}!
            </h1>
            <p>Take a deep breath. You're doing amazing today!</p>
          </div>
          <div className="quote">
            A calm mind
            <br />
            creates a happy life ♡
          </div>
        </div>

        {/* 4 METRICS — SAMPLE values until backend wiring (Part 10) */}
        <div className="metrics">
          <Metric title="Screen Time Today" value="5h 20m" change="↓ 12%" icon={<Clock3 />} tone="purple" />
          <Metric title="Break Adherence" value="78%" change="↑ 8%" icon={<Coffee />} tone="teal" />
          <Metric title="Focus Streak" value="6 Days" icon={<Flame />} tone="orange" bars />
          <Metric title="Wellness Score" value="92 / 100" icon={<Star />} tone="blue" />
        </div>

        {/* MIDDLE ROW */}
        <div className="middle">
          <section className="glass rhythm">
            <div className="heading">
              <h2>
                <BarChart3 />
                Work Rhythm
              </h2>
              <button>Today ⌄</button>
            </div>
            <div className="legend">
              <span>● Focus</span>
              <span>● Idle</span>
            </div>
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rhythm} barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(70,50,150,.15)" />
                  <XAxis dataKey="t" tick={{ fontSize: 11, fill: 'var(--ink)' }} />
                  <YAxis domain={[0, 60]} ticks={[0, 15, 30, 45, 60]} tick={{ fontSize: 11, fill: 'var(--ink)' }} />
                  <Tooltip />
                  <Bar dataKey="f" fill="#8245eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="i" fill="#c9c5d7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass state">
            <div className="heading">
              <h2>
                <UserRound />
                Current Work State
              </h2>
              <span className="status">● Focus</span>
            </div>
            <div className="state-content">
              <div className="laptop">✓</div>
              <div>
                <h3>Focus</h3>
                <p>Nudges paused during meetings (Google Calendar synced).</p>
              </div>
            </div>
            <div className="statebar">
              <i /><i /><i />
            </div>
            <div className="statelegend">● Focus　 ● Meeting　 ● Idle</div>
          </section>

          <section className="glass reminders">
            <div className="heading">
              <h2>
                <CalendarDays />
                Upcoming Reminders
              </h2>
              <button onClick={() => setActive('Reminders')}>
                View All <ArrowRight />
              </button>
            </div>
            {visible.map((r) => (
              <div className={'reminder ' + (r.done ? 'completed' : '')} key={r.id}>
                <span className={'rem-icon ' + r.kind}>
                  <RIcon kind={r.kind} />
                </span>
                <div>
                  <b>{r.title}</b>
                  <small>{r.detail}</small>
                </div>
                <time>{r.time}</time>
                <button
                  className="round"
                  onClick={() =>
                    setItems(items.map((x) => (x.id === r.id ? { ...x, done: !x.done } : x)))
                  }
                >
                  {r.done ? <Check /> : <ChevronRight />}
                </button>
              </div>
            ))}
          </section>
        </div>

        {/* BOTTOM ROW */}
        <div className="bottom">
          <section className="glass assistant">
            <div className="heading">
              <h2>
                <Sparkles />
                NEXORA Assistant
              </h2>
              <span className="online">● Online</span>
            </div>
            <div className="assistant-body">
              <div className="bot">✦</div>
              <div>
                <small className="disclaimer">
                  General wellness support, not medical advice.
                </small>
                <p>You've had 2h 40m of unbroken focus today. Consider taking a short break!</p>
                {chat.map((m, i) => (
                  <p className="sent" key={i}>
                    {m}
                  </p>
                ))}
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
              />
              <button type="submit">
                <Send />
              </button>
            </form>
          </section>

          <section className="glass nudge">
            <div className="heading">
              <h2>ϟ　Next Nudge</h2>
            </div>
            {done ? (
              <div className="done">
                <Check />
                Nudge completed
                <button
                  onClick={() => {
                    setDone(false);
                    setSnoozed(false);
                  }}
                >
                  Undo
                </button>
              </div>
            ) : (
              <>
                <div className="nudge-body">
                  <span>
                    <Droplet />
                  </span>
                  <div>
                    <h3>Hydration</h3>
                    <p>You haven't logged water in 2 hours.</p>
                  </div>
                </div>
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => {
                      setDone(true);
                      setSnoozed(false);
                    }}
                  >
                    Done
                  </button>
                  <button onClick={() => setSnoozed(true)}>
                    {snoozed ? 'Snoozed 10 min' : 'Snooze 10 min'}
                  </button>
                  <button onClick={() => setDone(true)}>Dismiss</button>
                </div>
              </>
            )}
          </section>

          <section className="glass profile">
            <div className="heading">
              <h2>
                <UserRound />
                Profile
              </h2>
              <button onClick={() => setActive('Profile')}>View Profile →</button>
            </div>
            <div className="person">
              <span>{initialChar}</span>
              <div>
                <b>{displayName}</b>
                <small>Wellness Explorer　♛</small>
              </div>
            </div>
            <div className="stats">
              <div>
                <Trophy />
                <b>6</b>
                <small>Streak</small>
              </div>
              <div>
                <Star />
                <b>850</b>
                <small>Points</small>
              </div>
              <div>
                <ShieldCheck />
                <b>3</b>
                <small>Badges</small>
              </div>
            </div>
            <button className="privacy-link" onClick={() => setActive('Settings')}>
              <ShieldCheck />
              Privacy &amp; Settings <ArrowRight />
            </button>
          </section>
        </div>

        <footer>
          NEXORA · Breathe - Focus - Thrive
          <span>All data stays on this device, encrypted.</span>
        </footer>
      </section>
    </main>
  );
}