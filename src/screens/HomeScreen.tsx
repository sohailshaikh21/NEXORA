import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Home, BarChart3, Bell, MessageCircle, UserRound, Settings, Search, ChevronDown,
  ChevronRight, Clock3, Coffee, Flame, Star, CalendarDays, Eye, Droplet, Footprints,
  Heart, ShieldCheck, Moon, ArrowRight, Send, Check, Sparkles, Trophy, Minus, Square,
  X, Zap, GlassWater, Laptop, Crown,
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip,
  XAxis, YAxis, ReferenceLine,
} from 'recharts';
import { api } from '../lib/api';
import './home.css';

const fallbackTrend = [12, 15, 13, 19, 22, 18, 24, 20, 25, 23, 29, 35].map((v, i) => ({ i, v }));

const fallbackRhythm = [
  { t: '9 AM', f: 42, i: 20 }, { t: '10 AM', f: 45, i: 14 }, { t: '11 AM', f: 31, i: 27 },
  { t: '12 PM', f: 37, i: 20 }, { t: '1 PM', f: 46, i: 14 }, { t: '2 PM', f: 42, i: 20 },
  { t: '3 PM', f: 36, i: 27 }, { t: '4 PM', f: 47, i: 16 }, { t: '5 PM', f: 41, i: 23 },
  { t: '6 PM', f: 30, i: 16 },
];

type ReminderRow = { id: number; title: string; detail: string; time: string; kind: string; done?: boolean };

const initialFallback: ReminderRow[] = [
  { id: 1, title: 'Eye Rest', detail: '20-20-20 rule · 2 min', time: '11:30 AM', kind: 'eye' },
  { id: 2, title: 'Hydration', detail: 'Drink water', time: '01:00 PM', kind: 'water' },
  { id: 3, title: 'Movement', detail: 'Take a short walk', time: '03:00 PM', kind: 'move' },
  { id: 4, title: 'Mindful Check-in', detail: 'How are you feeling?', time: '05:00 PM', kind: 'mind' },
];

function Lotus() {
  return <div className="lotus"><i /><i /><i /><i /><i /></div>;
}

function Trend({ tone }: { tone: string }) {
  return (
    <div className={'trend ' + tone}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={fallbackTrend}>
          <Area type="monotone" dataKey="v" stroke="currentColor" strokeWidth={2.5} fill="none" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function Metric({ title, value, change, icon, tone, bars = false }: {
  title: string; value: string; change?: string; icon: ReactNode; tone: string; bars?: boolean;
}) {
  return (
    <article className="glass metric">
      <div className={'metric-icon ' + tone}>{icon}</div>
      <div>
        <small>{title}</small>
        <strong>{value} {change && <em>{change}</em>}</strong>
      </div>
      {bars ? (
        <div className="bars">
          {[18, 25, 35, 48, 62, 77, 90].map((n, i) => <i key={i} style={{ height: n + '%' }} />)}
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

function RobotMascot() {
  return (
    <svg viewBox="0 0 100 96" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rb-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e8dcff" />
        </linearGradient>
        <linearGradient id="rb-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c1c6e" /><stop offset="1" stopColor="#1a1147" />
        </linearGradient>
        <radialGradient id="rb-eye" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#b6f7ff" /><stop offset="1" stopColor="#56b8ff" />
        </radialGradient>
      </defs>
      <path d="M50 8v9" stroke="#7a4be8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="6" r="4.5" fill="#9a5bff" stroke="#fff" strokeWidth="2" />
      <rect x="20" y="18" width="60" height="44" rx="20" fill="url(#rb-body)" stroke="#7c4be6" strokeWidth="2.8" />
      <rect x="27" y="26" width="46" height="28" rx="14" fill="url(#rb-screen)" />
      <circle cx="40" cy="38" r="4.5" fill="url(#rb-eye)" />
      <circle cx="60" cy="38" r="4.5" fill="url(#rb-eye)" />
      <path d="M45 45c3 2.5 7 2.5 10 0" stroke="#b39bff" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="14" y="32" width="7" height="14" rx="3.5" fill="#9a5bff" />
      <rect x="79" y="32" width="7" height="14" rx="3.5" fill="#9a5bff" />
      <rect x="28" y="62" width="44" height="26" rx="13" fill="url(#rb-body)" stroke="#7c4be6" strokeWidth="2.8" />
      <path d="M50 72.5c-1.8-2-5.5-2-5.5 1.3 0 2.3 3 4.2 5.5 6 2.5-1.8 5.5-3.7 5.5-6 0-3.3-3.7-3.3-5.5-1.3Z" fill="#b794f4" />
    </svg>
  );
}

function Avatar() {
  const [imgOk, setImgOk] = useState(true);
  if (imgOk) {
    return <img className="avatar-img" src={`${import.meta.env.BASE_URL}avatar-maryam.jpg`} alt="Profile" onError={() => setImgOk(false)} />;
  }
  return (
    <svg className="avatar-svg" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="av-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e8d8ff" /><stop offset="1" stopColor="#9f7aea" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill="url(#av-bg)" />
      <path d="M10 64c2-13 11-19 22-19s20 6 22 19Z" fill="#5b3ec9" />
      <ellipse cx="32" cy="31" rx="11.5" ry="13.5" fill="#f9dfd2" />
      <path d="M15 34c0-13 7-21 17-21s17 8 17 21c0 9-3 14-6 17H21c-3-3-6-8-6-17Z" fill="#1e1647" />
      <path d="M20 27c4-8 20-10 24 0-6-3-18-3-24 0Z" fill="#1e1647" />
      <circle cx="27.5" cy="31" r="1.6" fill="#261d58" />
      <circle cx="36.5" cy="31" r="1.6" fill="#261d58" />
      <path d="M28 37c2.4 2 5.6 2 8 0" stroke="#b56b78" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function isoToTime(iso: string | null | undefined) {
  if (!iso) return '--:--';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const TYPE_TO_KIND: Record<string, string> = {
  eye: 'eye',
  hydration: 'water',
  movement: 'move',
  mindful: 'mind',
};

interface HomeScreenProps {
  userName?: string;
  onNavigate?: (screen: string) => void;
}

export default function HomeScreen({ userName, onNavigate }: HomeScreenProps) {
  const displayName = userName?.trim() || 'there';

  const [active, setActive] = useState('Home');
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<ReminderRow[]>(initialFallback);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [snoozed, setSnoozed] = useState(false);
  const [notice, setNotice] = useState(false);

  const [dash, setDash] = useState<any>(null);
  const [nextNudge, setNextNudge] = useState<any>(null);
  const [cal, setCal] = useState<any>({ connected: false, in_meeting: false });
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [data, calData, profData] = await Promise.all([
          api.get('/api/dashboard/home'),
          api.get('/api/calendar/status').catch(() => null),
          api.get('/api/profile').catch(() => null),
        ]);
        if (!alive) return;
        setDash(data);
        if (calData) setCal(calData);
        if (profData) setProfile(profData);
        setNextNudge(data?.next_nudge || null);
        setDone(false);
        setSnoozed(false);
        if (Array.isArray(data?.upcoming_reminders)) {
          setItems(
            data.upcoming_reminders.map((r: any) => ({
              id: r.id,
              title: r.label,
              detail: r.detail || '',
              time: isoToTime(r.next_due),
              kind: TYPE_TO_KIND[r.type] || 'mind',
            }))
          );
        }
      } catch {
        // fallback stays
      }
    };
    load();
    const id = setInterval(load, 8000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const visible = useMemo(
    () => items.filter((x) => (x.title + ' ' + x.detail).toLowerCase().includes(query.toLowerCase())),
    [items, query]
  );

  const rawRhythm = Array.isArray(dash?.work_rhythm) ? dash.work_rhythm : [];
  const normRhythm = rawRhythm.map((r: any) => ({
    t: r.t ?? r.hour ?? r.label ?? r.time ?? r.slot ?? r.name ?? '',
    f: Number(r.f ?? r.focus ?? r.focus_min ?? r.focus_minutes ?? r.active ?? 0) || 0,
    i: Number(r.i ?? r.idle ?? r.idle_min ?? r.idle_minutes ?? 0) || 0,
  })).filter((x: any) => x.t);
  const rhythmData = normRhythm.length ? normRhythm : fallbackRhythm;
  const screenLabel = dash?.metrics?.screen_time_label || '0m';
  const adherencePct = dash?.metrics?.break_adherence_pct ?? 0;
  const streakDays = dash?.metrics?.focus_streak_days ?? 0;
  const wellnessScore = dash?.metrics?.wellness_score ?? 0;

  const calConnected = !!cal?.connected;
  const calInMeeting = !!cal?.in_meeting;
  const trackerState = dash?.current_state?.label || 'Focus';
  const stateLabel = calInMeeting ? 'Meeting' : trackerState;

  const badgesRaw = profile?.badges;
  const levelText = (() => {
    const lv = profile?.level;
    if (typeof lv === 'string' && lv.trim()) return lv;
    const num = typeof lv === 'number' ? lv : (profile?.level_number ?? profile?.level_num ?? 1);
    const name = profile?.level_name || profile?.level_title || profile?.title || 'Wellness Explorer';
    return 'Level ' + num + ' · ' + name;
  })();
  const badgesCount = Array.isArray(badgesRaw) ? badgesRaw.length : (typeof badgesRaw === 'number' ? badgesRaw : (profile?.badges_count ?? 0));
  const stateDescription =
    stateLabel === 'Meeting'
      ? calInMeeting
        ? 'Meeting active — nudges paused (Google Calendar synced).'
        : 'Nudges paused while you are in a meeting.'
      : stateLabel === 'Idle'
      ? 'You seem away. Nudges paused until you return.'
      : calConnected
      ? 'Nudges paused during meetings (Google Calendar synced).'
      : 'Nudges paused during meetings.';

  // Real deltas & focus text from dashboard data
  const trendArr = Array.isArray(dash?.trend_7d) ? dash.trend_7d : [];
  const todayMin = trendArr.length ? Number(trendArr[trendArr.length - 1]?.min ?? 0) : 0;
  const yestMin = trendArr.length > 1 ? Number(trendArr[trendArr.length - 2]?.min ?? 0) : 0;
  let screenDelta: string | undefined;
  if (yestMin > 0) {
    const diff = Math.round(((todayMin - yestMin) / yestMin) * 100);
    if (diff !== 0) screenDelta = (diff > 0 ? '↑ ' : '↓ ') + Math.abs(diff) + '%';
  }
  const focusMinutes = Number(dash?.metrics?.screen_time_min ?? 0);
  const focusHours = Math.floor(focusMinutes / 60);
  const focusMins = focusMinutes % 60;
  const focusLabel = focusMinutes >= 60 ? `${focusHours}h ${focusMins}m` : `${focusMinutes}m`;
  const assistantLine = focusMinutes > 0
    ? `You've logged ${focusLabel} of focus today. Consider taking a short break! 😊`
    : 'Take a deep breath and start your day calmly. 😊';

  const send = async () => {
    const text = message.trim();
    if (!text) return;
    setChat((prev) => [...prev, text]);
    setMessage('');
    try {
      const res = await api.post('/api/chat/send', { message: text });
      if (res?.assistant_message) setChat((prev) => [...prev, res.assistant_message]);
    } catch {
      setChat((prev) => [...prev, 'Backend se connect nahi ho paya.']);
    }
  };

  const respondNudge = async (status: 'done' | 'snoozed' | 'dismissed') => {
    const id = nextNudge?.id;
    if (!id) {
      if (status === 'snoozed') setSnoozed(true);
      else setDone(true);
      return;
    }
    try {
      await api.post(`/api/nudges/${id}/respond`, { status, snooze_min: status === 'snoozed' ? 10 : 0 });
      if (status === 'snoozed') setSnoozed(true);
      else setDone(true);
      const fresh = await api.get('/api/dashboard/home');
      setDash(fresh);
      setNextNudge(fresh?.next_nudge || null);
    } catch {
      if (status === 'snoozed') setSnoozed(true);
      else setDone(true);
    }
  };

  const handleNav = (name: string) => {
    setActive(name);
    onNavigate?.(name);
  };

  return (
    <main className={'home-shell ' + (dark ? 'dark' : '')}>
      <div className="mountains" />

      <aside className="sidebar">
        <div className="dots"><i /><i /><i /></div>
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
            <button key={x.n} className={active === x.n ? 'selected' : ''} onClick={() => handleNav(x.n)}>
              {x.i}<span>{x.n}</span>{x.badge && <b className="badge">{x.badge}</b>}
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
          <Moon /> Dark Mode
          <i className={dark ? 'switch on' : 'switch'}><b /></i>
        </button>
      </aside>

      <section className="main">
        <header>
          <label className="search">
            <Search />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search anything...  (Ctrl + K)" />
          </label>
          <div className="header-actions">
            <button className="bell" onClick={() => setNotice(!notice)}><Bell /><b>2</b></button>
            <button className="user" onClick={() => handleNav('Profile')}>
              <span><Avatar /></span>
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
            <h1>{getGreeting()}, {displayName}!</h1>
            <p>Take a deep breath. You're doing amazing today!</p>
          </div>
          <div className="quote">A calm mind<br />creates a happy life ♡</div>
        </div>

        <div className="metrics">
          <Metric title="Screen Time Today" value={screenLabel} change={screenDelta} icon={<Clock3 />} tone="purple" />
          <Metric title="Break Adherence" value={`${adherencePct}%`} icon={<Coffee />} tone="teal" />
          <Metric title="Focus Streak" value={`${streakDays} Days`} icon={<Flame />} tone="orange" bars />
          <Metric title="Wellness Score" value={`${wellnessScore} / 100`} icon={<Star />} tone="blue" />
        </div>

        <div className="middle">
          <section className="glass rhythm">
            <div className="heading">
              <h2><BarChart3 />Work Rhythm</h2>
              <button>Today ⌄</button>
            </div>
            <div className="legend"><span>● Focus</span><span>● Idle</span></div>
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rhythmData} barGap={3} margin={{ top: 22, right: 4, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(70,50,150,.15)" />
                  <XAxis dataKey="t" tick={{ fontSize: 11, fill: 'var(--ink)' }} />
                  <YAxis domain={[0, 60]} ticks={[0, 15, 30, 45, 60]} tick={{ fontSize: 11, fill: 'var(--ink)' }} />
                  <Tooltip />
                  <ReferenceLine x="11 AM" stroke="#6b52c9" strokeDasharray="4 4" label={{ value: 'Break', position: 'top', fill: '#3c2e86', fontSize: 10 }} />
                  <ReferenceLine x="1 PM" stroke="#6b52c9" strokeDasharray="4 4" label={{ value: 'Break', position: 'top', fill: '#3c2e86', fontSize: 10 }} />
                  <ReferenceLine x="4 PM" stroke="#6b52c9" strokeDasharray="4 4" label={{ value: 'Break', position: 'top', fill: '#3c2e86', fontSize: 10 }} />
                  <Bar dataKey="f" fill="#8245eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="i" fill="#c9c5d7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass state">
            <div className="heading">
              <h2><UserRound />Current Work State</h2>
              <span className="status">● {stateLabel}</span>
            </div>
            <div className="state-content">
              <div className="laptop"><Laptop /></div>
              <div>
                <h3>{stateLabel}</h3>
                <p>{stateDescription}</p>
              </div>
            </div>
            <div className="statebar"><i /><i /><i /></div>
            <div className="statelegend">● Focus　 ● Meeting　 ● Idle</div>
          </section>

          <section className="glass reminders">
            <div className="heading">
              <h2><CalendarDays />Upcoming Reminders</h2>
              <button onClick={() => handleNav('Reminders')}>View All <ArrowRight /></button>
            </div>
            {visible.map((r) => (
              <div className={'reminder ' + (r.done ? 'completed' : '')} key={r.id}>
                <span className={'rem-icon ' + r.kind}><RIcon kind={r.kind} /></span>
                <div className="rem-text">
                  <b>{r.title}</b>
                  <small>{r.detail}</small>
                </div>
                <time>{r.time}</time>
                <button
                  className="round"
                  onClick={() => setItems(items.map((x) => (x.id === r.id ? { ...x, done: !x.done } : x)))}
                >
                  {r.done ? <Check /> : <ChevronRight />}
                </button>
              </div>
            ))}
          </section>
        </div>

        <div className="bottom">
          <section className="glass assistant">
            <div className="heading">
              <h2><Sparkles />NEXORA Assistant</h2>
              <span className="online">● Online</span>
            </div>
            <div className="assistant-body">
              <div className="bot"><RobotMascot /></div>
              <div>
                <small className="disclaimer">General wellness support, not medical advice.</small>
                <p>{assistantLine}</p>
                {chat.map((m, i) => <p className="sent" key={i}>{m}</p>)}
              </div>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }}>
              <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message..." />
              <button type="submit"><Send /></button>
            </form>
          </section>

          <section className="glass nudge">
            <div className="heading">
              <h2 className="nudge-head"><Zap size={18} /> Next Nudge</h2>
            </div>
            {done ? (
              <div className="done">
                <Check /> Nudge completed
                <button onClick={() => { setDone(false); setSnoozed(false); }}>Undo</button>
              </div>
            ) : (
              <>
                <div className="nudge-body">
                  <span><GlassWater /></span>
                  <div>
                    <h3>{nextNudge?.title || 'Hydration'}</h3>
                    <p>{nextNudge?.reason || "You haven't logged water in 2 hours."}</p>
                  </div>
                </div>
                <div className="actions">
                  <button className="primary" onClick={() => respondNudge('done')}>Done</button>
                  <button onClick={() => respondNudge('snoozed')}>
                    {snoozed ? 'Snoozed 10 min' : 'Snooze 10 min'}
                  </button>
                  <button onClick={() => respondNudge('dismissed')}>Dismiss</button>
                </div>
              </>
            )}
          </section>

          <section className="glass profile">
            <div className="heading">
              <h2><UserRound />Profile</h2>
              <button onClick={() => handleNav('Profile')}>View Profile →</button>
            </div>
            <div className="person">
              <span><Avatar /></span>
              <div>
                <b>{displayName}</b>
                <small>{levelText} <Crown size={14} className="crown" /></small>
              </div>
            </div>
            <div className="stats">
              <div><Trophy /><b>{streakDays}</b><small>Streak</small></div>
              <div><Star /><b>{profile?.points ?? 0}</b><small>Points</small></div>
              <div><ShieldCheck /><b>{badgesCount}</b><small>Badges</small></div>
            </div>
            <button className="privacy-link" onClick={() => handleNav('Settings')}>
              <ShieldCheck /> Privacy &amp; Settings <ArrowRight />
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