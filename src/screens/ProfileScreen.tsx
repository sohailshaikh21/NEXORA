import { useEffect, useState } from 'react';
import {
  Home, ChartNoAxesColumn, BellRing, MessageCircle, UserRound, Settings,
  Search, ChevronDown, ChevronRight, Pencil, Target, Trophy, Flame, Star,
  ShieldCheck, Eye, Download, Trash2, Moon, Info, Sparkles, Coffee, Droplet,
  Lock, CalendarCheck, Crown, Minus, Square, X,
} from 'lucide-react';
import { api } from '../lib/api';
import './profile.css';

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-prof" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" /><stop offset=".5" stopColor="#9a5bff" /><stop offset="1" stopColor="#5423d4" />
        </linearGradient>
      </defs>
      <path d="M50 4C31 25 37 49 50 66C63 49 69 25 50 4Z" fill="url(#petal-prof)" />
      <path d="M22 22C13 44 25 61 48 70C48 48 39 31 22 22Z" fill="url(#petal-prof)" />
      <path d="M78 22C87 44 75 61 52 70C52 48 61 31 78 22Z" fill="url(#petal-prof)" />
      <path d="M7 44C8 61 24 74 47 76C38 58 25 47 7 44Z" fill="#8b4df0" />
      <path d="M93 44C92 61 76 74 53 76C62 58 75 47 93 44Z" fill="#8b4df0" />
      <path d="M50 44C39 57 42 69 50 80C58 69 61 57 50 44Z" fill="#f2eaff" opacity=".95" />
    </svg>
  );
}

function Avatar({ className = 'avatar' }: { className?: string }) {
  const [imgOk, setImgOk] = useState(true);
  if (imgOk) return <img className={className} src="/avatar-maryam.jpg" alt="Profile" onError={() => setImgOk(false)} />;
  return (
    <svg viewBox="0 0 80 80" className={className} aria-label="Profile">
      <defs><clipPath id="avclip-prof"><circle cx="40" cy="40" r="39" /></clipPath></defs>
      <g clipPath="url(#avclip-prof)">
        <rect width="80" height="80" fill="#e6d9f4" />
        <path d="M10 80Q10 52 40 50Q70 52 70 80" fill="#29375c" />
        <circle cx="40" cy="34" r="16" fill="#f6c7a9" />
        <path d="M22 34Q20 8 40 6Q62 8 60 34Q50 22 38 24Q28 28 22 34" fill="#2b1c21" />
        <path d="M31 37h5m9 0h5" stroke="#3a2530" strokeWidth="2" strokeLinecap="round" />
        <path d="M36 48q4 4 9 0" fill="none" stroke="#a64f53" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const ALL_BADGES = [
  { id: 'first_break',     label: 'First Break',     icon: Star,          earnedType: 'gold'   },
  { id: 'streak_6',        label: '6-Day Streak',    icon: CalendarCheck, earnedType: 'violet' },
  { id: 'eye_pro',         label: 'Eye Care Pro',    icon: Eye,           earnedType: 'blue'   },
  { id: 'streak_10',       label: '10-Day Streak',   icon: Star,          earnedType: 'gold'   },
  { id: 'mindful_master',  label: 'Mindful Master',  icon: CalendarCheck, earnedType: 'violet' },
  { id: 'early_bird',      label: 'Early Bird',      icon: Eye,           earnedType: 'blue'   },
];

export default function ProfileScreen({ userName, onNavigate }: { userName?: string; onNavigate?: (s: string) => void }) {
  const displayName = userName?.trim() || 'there';
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState('');
  const [prof, setProf] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [r, n] = await Promise.all([
          api.get('/api/profile'),
          api.get('/api/nudges/recent?limit=200').catch(() => null),
        ]);
        setProf(r);
        setEvents((n && n.events) || []);
      } catch {}
    };
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, []);

  const navItems = [
    [Home, 'Home'], [ChartNoAxesColumn, 'Analytics'], [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'], [UserRound, 'Profile'], [Settings, 'Settings'],
  ] as const;

  const points = prof?.points ?? 0;
  const streak = prof?.streak_days ?? 0;
  const badgesCount = prof?.badges_count ?? 0;
  const levelLabel = prof?.level_label || 'Wellness Beginner';
  const xpProgress = prof?.xp_progress ?? 0;
  const xpNeeded = prof?.xp_needed ?? 1;
  const xpNext = prof?.xp_next_level ?? 200;
  const level = prof?.level ?? 1;
  const earnedBadges: any[] = prof?.badges || [];
  const levelPct = Math.min(100, Math.round((xpProgress / Math.max(1, xpNeeded)) * 100));

  const todayIso = new Date().toLocaleDateString('en-CA');
  const doneToday = events.filter((e: any) => e.status === 'done' && (e.responded_at || '').slice(0, 10) === todayIso);
  const countType = (type: string) => doneToday.filter((e: any) => e.type === type).length;
  const breaksToday = countType('movement');
  const hydrationToday = countType('hydration');
  const eyeToday = countType('eye');

  const goalTargets = [
    { icon: Coffee, title: 'Take 8 breaks per day', current: breaksToday, target: 8, tone: 'purple', suffix: 'today' },
    { icon: Droplet, title: 'Drink water reminders', current: hydrationToday, target: 6, tone: 'blue', suffix: '' },
    { icon: Eye, title: 'Eye rest', current: eyeToday, target: 5, tone: 'purple', suffix: '' },
  ];

  const goals = goalTargets.map((g) => ({
    icon: g.icon,
    title: g.title,
    tone: g.tone,
    count: g.suffix ? `${g.current} of ${g.target} ${g.suffix}` : `${g.current} of ${g.target}`,
    width: `${Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100))}%`,
  }));

  const weeklyBreakData = (() => {
    const days: { day: string; value: number; iso: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toLocaleDateString('en-CA');
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const count = events.filter((e: any) => e.status === 'done' && (e.responded_at || '').slice(0, 10) === iso).length;
      days.push({ day: label, value: count, iso });
    }
    return days;
  })();

  const maxBreak = Math.max(1, ...weeklyBreakData.map((d) => d.value));

  const exportData = async () => {
    try {
      const res = await api.get('/api/data/export');
      const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `nexora-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {}
  };

  const deleteData = async () => {
    if (!window.confirm('Delete all local NEXORA data permanently?')) return;
    try { await api.post('/api/data/delete'); window.location.reload(); } catch {}
  };

  return (
    <div className={'profile-page ' + (dark ? 'is-dark' : '')}>
      <aside className="sidebar">
        <div className="mac-dots"><i /><i /><i /></div>
        <div className="brand"><Lotus /><b>NEXORA</b><span>Breathe - Focus - Thrive</span></div>
        <nav>
          {navItems.map(([I, n]) => (
            <div key={n} className={'navitem ' + (n === 'Profile' ? 'active' : '')} onClick={() => onNavigate?.(n)} role="button" tabIndex={0}>
              <I size={22} strokeWidth={2.4} /><span>{n}</span>{n === 'Reminders' && <em>2</em>}
            </div>
          ))}
        </nav>
        <div className="privacy">
          <div className="privacy-shield"><ShieldCheck size={19} color="#fff" strokeWidth={2.6} /></div>
          <div><b>Data stays on this device - encrypted</b><p>No keystrokes or screenshots recorded.</p></div>
        </div>
        <button className="dark-toggle" type="button" onClick={() => setDark(!dark)}>
          <Moon size={19} color="#ffe26a" fill="#ffe26a" /><span>Dark Mode</span><i />
        </button>
      </aside>

      <main className="main">
        <div className="an-topbar">
          <div className="search"><Search size={19} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search anything...  (Ctrl + K)" /></div>
          <div className="topright">
            <div className="bell-wrap"><BellRing size={23} /><b className="badge">2</b></div>
            <Avatar className="avatar" /><ChevronDown size={18} />
            <div className="win-controls" aria-hidden="true">
              <button type="button" tabIndex={-1}><Minus size={14} /></button>
              <button type="button" tabIndex={-1}><Square size={12} /></button>
              <button type="button" tabIndex={-1}><X size={14} /></button>
            </div>
          </div>
        </div>

        <div className="pr-header-row">
          <div className="heading"><h1>Profile</h1><p>Your wellness journey at a glance</p></div>
          <div className="quote">A calm mind<br />creates a happy life ♡</div>
          <button type="button" className="edit-profile-btn"><Pencil size={16} /> Edit Profile</button>
        </div>

        <div className="pr-top-row">
          <section className="glass pr-panel profile-card">
            <div className="identity">
              <div className="portrait-ring"><Avatar className="portrait" /></div>
              <div className="identity-info">
                <h2>{displayName}</h2>
                <div className="rank-pill"><Crown size={16} color="#f5b21b" fill="#f5b21b" /> {levelLabel}</div>
                <div className="level-bar"><i style={{ width: `${levelPct}%` }} /></div>
                <b className="level-text">Level {level} - {xpProgress} / {xpNeeded} points to next level</b>
              </div>
            </div>

            <div className="pr-stats">
              <div className="pr-stat">
                <Flame className="st-ic flame" fill="currentColor" strokeWidth={1.8} />
                <div><span>Streak</span><b>{streak} days</b></div>
              </div>
              <div className="pr-stat">
                <Star className="st-ic star" fill="currentColor" strokeWidth={1.8} />
                <div><span>Points</span><b>{points}</b></div>
              </div>
              <div className="pr-stat">
                <ShieldCheck className="st-ic shield" fill="currentColor" strokeWidth={1.8} />
                <div><span>Badges</span><b>{badgesCount}</b></div>
              </div>
            </div>
          </section>

          <section className="glass pr-panel goals-card">
            <header>
              <div className="panel-head"><Target color="#7431df" strokeWidth={2.5} /><b>Weekly Goals</b></div>
              <button type="button" className="set-goals-btn"><Sparkles size={15} /> Set Goals</button>
            </header>
            <div className="goal-list">
              {goals.map((g) => {
                const Icon = g.icon;
                return (
                  <div className="goal-row" key={g.title}>
                    <div className={'goal-ic ' + g.tone}><Icon fill="currentColor" strokeWidth={1.7} /></div>
                    <div className="goal-main">
                      <b>{g.title}</b>
                      <div className={'goal-progress ' + g.tone}><i style={{ width: g.width }} /></div>
                    </div>
                    <strong>{g.count}</strong>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="pr-bottom-row">
          <section className="glass pr-panel badges-card">
            <header>
              <div className="panel-head"><Trophy color="#f0b417" fill="#f0b417" strokeWidth={2.2} /><b>Badges</b></div>
            </header>
            <div className="badge-grid">
              {ALL_BADGES.map((b) => {
                const earned = earnedBadges.find((e) => e.id === b.id);
                const Icon = earned ? b.icon : Lock;
                const type = earned ? b.earnedType : 'locked';
                return (
                  <div className="badge-item" key={b.id}>
                    <div className={'medal ' + type}><Icon fill="currentColor" strokeWidth={2} /></div>
                    <span>{b.label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass pr-panel progress-card">
            <header>
              <div className="panel-head"><ChartNoAxesColumn color="#7431df" strokeWidth={2.5} /><b>Weekly Progress</b></div>
            </header>
            <div className="week-chart">
              <span className="y-label">Breaks</span>
              <div className="plot">
                <div className="gridlines">
                  {[10, 8, 6, 4, 2, 0].map((n) => <div key={n}><span>{n}</span></div>)}
                </div>
                <div className="bars">
                  {weeklyBreakData.map((d) => (
                    <div className="bar-col" key={d.day}>
                      <b>{d.value}</b>
                      <i style={{ height: Math.max(2, (d.value / maxBreak) * 74) + '%' }} />
                      <span>{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="week-insight"><Info size={16} color="#6d34e0" /><span>Keep going — every break counts.</span></div>
          </section>

          <section className="glass pr-panel account-card">
            <header>
              <div className="panel-head"><UserRound color="#7431df" strokeWidth={2.5} /><b>Account</b></div>
            </header>
            <div className="account-list">
              <button type="button" className="account-row" onClick={() => onNavigate?.('Profile')}>
                <UserRound /><b>Personal Details</b><ChevronRight className="chev" />
              </button>
              <button type="button" className="account-row" onClick={() => onNavigate?.('Settings')}>
                <ShieldCheck /><b>Privacy and Settings</b><ChevronRight className="chev" />
              </button>
              <button type="button" className="account-row" onClick={exportData}>
                <Download /><b>Export My Data</b><ChevronRight className="chev" />
              </button>
              <button type="button" className="account-row danger" onClick={deleteData}>
                <Trash2 /><b>Delete My Data</b><ChevronRight className="chev" />
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}