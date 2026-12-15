import { useState, type ReactNode } from 'react';
import {
  Search, Bell, ChevronDown, Home, ChartNoAxesColumn, BellRing, MessageCircle,
  UserRound, Settings, ShieldCheck, Moon, Minus, Square, X, Plus, ArrowRight,
  Eye, Droplet, PersonStanding, Heart, Pencil, SlidersHorizontal, Activity,
  CalendarDays, History, Zap, Brain, Check, Clock3,
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import './reminders.css';

interface ReminderItem {
  id: number;
  icon: any;
  tone: string;
  title: string;
  detail: string;
  time: string;
  repeat: string;
  enabled: boolean;
}

const initialReminders: ReminderItem[] = [
  { id: 1, icon: Eye, tone: 'violet', title: 'Eye Rest', detail: '20-20-20 rule · 2 min', time: '11:30 AM', repeat: 'Every 1 hour', enabled: true },
  { id: 2, icon: Droplet, tone: 'blue', title: 'Hydration', detail: 'Drink water', time: '01:00 PM', repeat: 'Every 2 hours', enabled: true },
  { id: 3, icon: PersonStanding, tone: 'mint', title: 'Movement', detail: 'Take a short walk', time: '03:00 PM', repeat: 'Every 90 min', enabled: true },
  { id: 4, icon: Heart, tone: 'pink', title: 'Mindful Check-in', detail: 'How are you feeling?', time: '05:00 PM', repeat: 'Daily', enabled: true },
];

const activities = [
  { icon: Eye, tone: 'violet', title: 'Eye Rest', time: '11:30 AM', status: 'Done', statusTone: 'done' },
  { icon: Droplet, tone: 'blue', title: 'Hydration', time: '01:00 PM', status: 'Snoozed', statusTone: 'snoozed' },
  { icon: PersonStanding, tone: 'mint', title: 'Movement', time: '03:00 PM', status: 'Done', statusTone: 'done' },
  { icon: Heart, tone: 'pink', title: 'Mindful Check-in', time: '05:00 PM', status: 'Dismissed', statusTone: 'dismissed' },
];

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-rem" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" />
          <stop offset="0.5" stopColor="#9a5bff" />
          <stop offset="1" stopColor="#5423d4" />
        </linearGradient>
      </defs>
      <path d="M50 4C31 25 37 49 50 66C63 49 69 25 50 4Z" fill="url(#petal-rem)" />
      <path d="M22 22C13 44 25 61 48 70C48 48 39 31 22 22Z" fill="url(#petal-rem)" />
      <path d="M78 22C87 44 75 61 52 70C52 48 61 31 78 22Z" fill="url(#petal-rem)" />
      <path d="M7 44C8 61 24 74 47 76C38 58 25 47 7 44Z" fill="#8b4df0" />
      <path d="M93 44C92 61 76 74 53 76C62 58 75 47 93 44Z" fill="#8b4df0" />
      <path d="M50 44C39 57 42 69 50 80C58 69 61 57 50 44Z" fill="#f2eaff" opacity=".95" />
    </svg>
  );
}

function Avatar() {
  return (
    <svg viewBox="0 0 80 80" className="avatar" aria-label="Profile">
      <defs>
        <clipPath id="avclip-rem"><circle cx="40" cy="40" r="39" /></clipPath>
        <linearGradient id="skin-rem" x2="0" y2="1">
          <stop stopColor="#f6c7a9" /><stop offset="1" stopColor="#d98f70" />
        </linearGradient>
      </defs>
      <g clipPath="url(#avclip-rem)">
        <rect width="80" height="80" fill="#e6d9f4" />
        <path d="M10 80Q10 52 40 50Q70 52 70 80" fill="#29375c" />
        <path d="M18 31Q14 3 41 5Q68 7 63 39L59 55H21Z" fill="#2b1c21" />
        <ellipse cx="40" cy="35" rx="19" ry="24" fill="url(#skin-rem)" />
        <path d="M21 32Q21 7 43 9Q61 10 61 31Q49 22 37 23Q29 29 21 32" fill="#2b1c21" />
        <path d="M31 37h5m9 0h5" stroke="#3a2530" strokeWidth="2" strokeLinecap="round" />
        <path d="M36 48q4 4 9 0" fill="none" stroke="#a64f53" strokeWidth="2" strokeLinecap="round" />
        <path d="M28 60l12 12 12-12" fill="#f5f1f8" />
      </g>
    </svg>
  );
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      className={'rm-toggle ' + (on ? 'on' : '')}
      aria-label={label}
      aria-pressed={on}
      onClick={onToggle}
    >
      <span />
    </button>
  );
}

function Spark({ variant, tone }: { variant: number; tone: string }) {
  const dataSets = [
    [16, 19, 17, 24, 20, 28, 32, 26, 38],
    [18, 24, 22, 30, 26, 35, 31, 42, 46],
    [15, 18, 22, 19, 27, 24, 32, 29, 37],
  ];
  const colors: Record<string, string> = {
    purple: '#8146e9',
    green: '#22b886',
    blue: '#3b82f6',
  };
  const d = dataSets[variant % dataSets.length].map((v, i) => ({ i, v }));
  return (
    <div className="rm-spark">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={d} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`rm-sp-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors[tone]} stopOpacity={0.4} />
              <stop offset="100%" stopColor={colors[tone]} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={colors[tone]} strokeWidth={2.4} fill={`url(#rm-sp-${variant})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface RemindersProps {
  onNavigate?: (screen: string) => void;
}

export default function RemindersScreen({ onNavigate }: RemindersProps) {
  const [reminders, setReminders] = useState(initialReminders);
  const [smart, setSmart] = useState({ meetings: true, rhythm: true, quiet: true });
  const [nudgeState, setNudgeState] = useState('');
  const [dark, setDark] = useState(false);

  const toggleReminder = (id: number) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const navItems = [
    [Home, 'Home'],
    [ChartNoAxesColumn, 'Analytics'],
    [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'],
    [UserRound, 'Profile'],
    [Settings, 'Settings'],
  ] as const;

  return (
    <div className={'reminders-page ' + (dark ? 'is-dark' : '')}>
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
              className={'navitem ' + (n === 'Reminders' ? 'active' : '')}
              onClick={() => onNavigate?.(n)}
              role="button"
              tabIndex={0}
            >
              <I size={20} strokeWidth={2.3} />
              <span>{n}</span>
              {n === 'Reminders' && <em>2</em>}
            </div>
          ))}
        </nav>
        <div className="privacy">
          <div className="privacy-shield"><ShieldCheck size={18} color="#fff" strokeWidth={2.6} /></div>
          <div>
            <b>Data stays on this device - encrypted</b>
            <p>No keystrokes or screenshots recorded.</p>
          </div>
        </div>
        <button className="dark-toggle" type="button" onClick={() => setDark(!dark)}>
          <Moon size={18} color="#ffe26a" fill="#ffe26a" />
          <span>Dark Mode</span>
          <i />
        </button>
      </aside>

      {/* MAIN */}
      <main className="main">
        <div className="an-topbar">
          <div className="search">
            <Search size={18} />
            <span>Search anything...  (Ctrl + K)</span>
          </div>
          <div className="topright">
            <div className="bell-wrap">
              <Bell size={22} />
              <b className="badge">2</b>
            </div>
            <Avatar />
            <ChevronDown size={17} />
            <div className="win-controls" aria-hidden="true">
              <button type="button" tabIndex={-1}><Minus size={13} /></button>
              <button type="button" tabIndex={-1}><Square size={11} /></button>
              <button type="button" tabIndex={-1}><X size={13} /></button>
            </div>
          </div>
        </div>

        <div className="rm-header-row">
          <div className="heading">
            <h1>Reminders</h1>
            <p>Smart nudges that adapt to your work rhythm</p>
          </div>
          <button type="button" className="add-reminder-btn">
            <Plus size={18} /> Add Reminder
          </button>
        </div>

        {/* 3 Metrics */}
        <div className="rm-metrics">
          <section className="glass rm-metric">
            <div className="rm-metric-icon violet"><CalendarDays size={25} /></div>
            <div className="rm-metric-text">
              <span>Active Reminders</span>
              <strong>4</strong>
            </div>
            <Spark variant={0} tone="purple" />
          </section>

          <section className="glass rm-metric">
            <div className="rm-metric-icon mint"><Check size={25} /></div>
            <div className="rm-metric-text">
              <span>Nudges Accepted</span>
              <strong>64%</strong>
            </div>
            <Spark variant={1} tone="green" />
          </section>

          <section className="glass rm-metric">
            <div className="rm-metric-icon blue"><Clock3 size={25} /></div>
            <div className="rm-metric-text">
              <span>Snoozed Today</span>
              <strong>2</strong>
            </div>
            <Spark variant={2} tone="blue" />
          </section>
        </div>

        {/* GRID */}
        <div className="rm-grid">
          {/* My Reminders */}
          <section className="glass rm-panel my-reminders">
            <header>
              <div><Bell size={20} color="#7431df" /><b>My Reminders</b></div>
              <button type="button">View All <ArrowRight size={14} /></button>
            </header>
            <div className="rm-list">
              {reminders.map((r) => {
                const Icon = r.icon;
                return (
                  <div className="rm-row" key={r.id}>
                    <span className={'rm-ic ' + r.tone}>
                      <Icon size={20} fill="currentColor" strokeWidth={1.8} />
                    </span>
                    <div className="rm-name">
                      <b>{r.title}</b>
                      <span>{r.detail}</span>
                    </div>
                    <span className="rm-time">{r.time}</span>
                    <span className="rm-repeat">{r.repeat}</span>
                    <Switch
                      on={r.enabled}
                      onToggle={() => toggleReminder(r.id)}
                      label={`Toggle ${r.title}`}
                    />
                    <button type="button" className="rm-edit" aria-label={`Edit ${r.title}`}>
                      <Pencil size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Smart Timing */}
          <section className="glass rm-panel smart-timing">
            <header>
              <div><SlidersHorizontal size={20} color="#7431df" /><b>Smart Timing</b></div>
            </header>
            <p className="rm-sub">Adaptive scheduling to fit your routine.</p>

            <div className="rm-smart-rows">
              <div className="rm-setting">
                <CalendarDays size={20} color="#6d34e0" />
                <div className="rm-setting-label">
                  Pause during meetings
                  <small>(Google Calendar synced)</small>
                </div>
                <Switch
                  on={smart.meetings}
                  onToggle={() => setSmart((s) => ({ ...s, meetings: !s.meetings }))}
                  label="Pause during meetings"
                />
              </div>

              <div className="rm-setting">
                <Activity size={20} color="#6d34e0" />
                <div className="rm-setting-label">Adapt timing to my work rhythm</div>
                <Switch
                  on={smart.rhythm}
                  onToggle={() => setSmart((s) => ({ ...s, rhythm: !s.rhythm }))}
                  label="Adapt timing"
                />
              </div>

              <div className="rm-setting">
                <Moon size={20} color="#6d34e0" />
                <div className="rm-setting-label">Quiet hours 7 PM - 9 AM</div>
                <Switch
                  on={smart.quiet}
                  onToggle={() => setSmart((s) => ({ ...s, quiet: !s.quiet }))}
                  label="Quiet hours"
                />
              </div>
            </div>

            <div className="rm-learning">
              <Brain size={16} color="#6d34e0" />
              <span>NEXORA learns from Done / Snooze / Dismiss.</span>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="glass rm-panel recent-activity">
            <header>
              <div><History size={20} color="#7431df" /><b>Recent Activity</b></div>
              <button type="button">View All <ArrowRight size={14} /></button>
            </header>
            <div className="rm-activity-list">
              {activities.map((a) => {
                const Icon = a.icon;
                return (
                  <div className="rm-act-row" key={a.title}>
                    <span className={'rm-ic-sm ' + a.tone}>
                      <Icon size={16} fill="currentColor" />
                    </span>
                    <b>{a.title} · {a.time}</b>
                    <span className={'rm-status ' + a.statusTone}>{a.status}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Nudge Preview */}
          <section className="glass rm-panel nudge-preview">
            <header>
              <div><Zap size={20} color="#f2bb18" fill="#f2bb18" /><b>Nudge Preview</b></div>
            </header>

            <div className="rm-nudge-box">
              <span className="rm-water-ic"><Droplet size={32} fill="#4d9df5" color="#4d9df5" /></span>
              <div>
                <h3>Hydration</h3>
                <p>You haven't logged water in 2 hours.</p>
              </div>
            </div>

            <div className="rm-nudge-actions">
              <button type="button" className="primary" onClick={() => setNudgeState('Done')}>Done</button>
              <button type="button" onClick={() => setNudgeState('Snoozed for 10 min')}>Snooze 10 min</button>
              <button type="button" onClick={() => setNudgeState('Dismissed')}>Dismiss</button>
            </div>

            {nudgeState && <div className="rm-feedback">{nudgeState}</div>}
          </section>
        </div>
      </main>
    </div>
  );
}