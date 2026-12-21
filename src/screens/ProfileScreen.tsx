import { useState } from 'react';
import {
  Home, ChartNoAxesColumn, BellRing, MessageCircle, UserRound, Settings,
  Search, ChevronDown, ChevronRight, Pencil, Target, Trophy, Flame, Star,
  ShieldCheck, Eye, Download, Trash2, Moon, Info, Sparkles, Coffee, Droplet,
  Lock, CalendarCheck, Crown, Minus, Square, X,
} from 'lucide-react';
import './profile.css';

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-prof" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" />
          <stop offset="0.5" stopColor="#9a5bff" />
          <stop offset="1" stopColor="#5423d4" />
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
  if (imgOk) {
    return (
      <img
        className={className}
        src={`${import.meta.env.BASE_URL}avatar-maryam.jpg`}
        alt="Maryam"
        onError={() => setImgOk(false)}
      />
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className} aria-label="Profile">
      <defs>
        <clipPath id="avclip-prof"><circle cx="40" cy="40" r="39" /></clipPath>
        <linearGradient id="skin-prof" x2="0" y2="1">
          <stop stopColor="#f6c7a9" /><stop offset="1" stopColor="#d98f70" />
        </linearGradient>
        <linearGradient id="hair-prof" x2="0" y2="1">
          <stop stopColor="#3a2a5e" /><stop offset="1" stopColor="#1d1236" />
        </linearGradient>
      </defs>
      <g clipPath="url(#avclip-prof)">
        <rect width="80" height="80" fill="#e6d9f4" />
        <path d="M8 80Q8 52 40 50Q72 52 72 80" fill="#eef0f8" />
        <path d="M15 38Q12 4 40 4Q68 4 65 38L64 66H16Z" fill="url(#hair-prof)" />
        <ellipse cx="40" cy="34" rx="17" ry="21" fill="url(#skin-prof)" />
        <path d="M20 30Q20 6 41 7Q62 8 62 30Q50 20 38 21Q28 26 20 30" fill="url(#hair-prof)" />
        <path d="M32 35q3-2 6 0m4 0q3-2 6 0" stroke="#2e2233" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M35 46q5 4 10 0" fill="none" stroke="#c4586a" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

interface ProfileProps {
  userName?: string;
  onNavigate?: (screen: string) => void;
}

const goals = [
  { icon: Coffee, title: 'Take 8 breaks per day', count: '7 of 9 today', width: '76%', tone: 'purple' },
  { icon: Droplet, title: 'Drink water reminders', count: '5 of 6', width: '74%', tone: 'blue' },
  { icon: Eye, title: 'Eye rest', count: '4 of 5', width: '71%', tone: 'purple' },
];

const badges = [
  { label: 'First Break', type: 'gold', icon: Star },
  { label: '6-Day Streak', type: 'violet', icon: CalendarCheck },
  { label: 'Eye Care Pro', type: 'blue', icon: Eye },
  { label: '10-Day Streak', type: 'locked', icon: Lock },
  { label: 'Mindful Master', type: 'locked', icon: Lock },
  { label: 'Early Bird', type: 'locked', icon: Lock },
];

const weekData = [
  { day: 'Mon', value: 6 },
  { day: 'Tue', value: 8 },
  { day: 'Wed', value: 7 },
  { day: 'Thu', value: 9 },
  { day: 'Fri', value: 7 },
  { day: 'Sat', value: 8 },
  { day: 'Sun', value: 6 },
];

export default function ProfileScreen({ userName, onNavigate }: ProfileProps) {
  const displayName = userName?.trim() || 'Maryam';
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState('');

  const navItems = [
    [Home, 'Home'],
    [ChartNoAxesColumn, 'Analytics'],
    [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'],
    [UserRound, 'Profile'],
    [Settings, 'Settings'],
  ] as const;

  return (
    <div className={'profile-page ' + (dark ? 'is-dark' : '')}>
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
              className={'navitem ' + (n === 'Profile' ? 'active' : '')}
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
              <BellRing size={23} />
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

        <div className="pr-header-row">
          <div className="heading">
            <h1>Profile</h1>
            <p>Your wellness journey at a glance</p>
          </div>
          <div className="quote">A calm mind<br />creates a happy life ♡</div>
          <button type="button" className="edit-profile-btn">
            <Pencil size={17} /> Edit Profile
          </button>
        </div>

        {/* TOP ROW */}
        <div className="pr-top-row">
          <section className="glass pr-panel profile-card">
            <div className="identity">
              <div className="portrait-ring">
                <Avatar className="portrait" />
              </div>
              <div className="identity-info">
                <h2>{displayName}</h2>
                <div className="rank-pill">
                  <Crown size={17} color="#f5b21b" fill="#f5b21b" /> Wellness Explorer
                </div>
                <div className="level-bar">
                  <i />
                </div>
                <b className="level-text">Level 3 - 850 / 1000 points to next level</b>
              </div>
            </div>

            <div className="pr-stats">
              <div className="pr-stat">
                <Flame className="st-ic flame" fill="currentColor" strokeWidth={1.6} />
                <div>
                  <span>Streak</span>
                  <b>6 days</b>
                </div>
              </div>
              <div className="pr-stat">
                <Star className="st-ic star" fill="currentColor" strokeWidth={1.6} />
                <div>
                  <span>Points</span>
                  <b>850</b>
                </div>
              </div>
              <div className="pr-stat">
                <ShieldCheck className="st-ic shield" fill="currentColor" strokeWidth={1.6} />
                <div>
                  <span>Badges</span>
                  <b>3</b>
                </div>
              </div>
            </div>
          </section>

          <section className="glass pr-panel goals-card">
            <header>
              <div className="panel-head">
                <Target color="#7431df" strokeWidth={2.5} />
                <b>Weekly Goals</b>
              </div>
              <button type="button" className="set-goals-btn">
                <Sparkles size={15} /> Set Goals
              </button>
            </header>

            <div className="goal-list">
              {goals.map((g) => {
                const Icon = g.icon;
                return (
                  <div className="goal-row" key={g.title}>
                    <div className={'goal-ic ' + g.tone}>
                      <Icon fill="currentColor" strokeWidth={1.6} />
                    </div>
                    <div className="goal-main">
                      <b>{g.title}</b>
                      <div className={'goal-progress ' + g.tone}>
                        <i style={{ width: g.width }} />
                      </div>
                    </div>
                    <strong>{g.count}</strong>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* BOTTOM ROW */}
        <div className="pr-bottom-row">
          <section className="glass pr-panel badges-card">
            <header>
              <div className="panel-head">
                <Trophy color="#f0b417" fill="#f0b417" strokeWidth={2.2} />
                <b>Badges</b>
              </div>
            </header>
            <div className="badge-grid">
              {badges.map((b) => {
                const Icon = b.icon;
                return (
                  <div className="badge-item" key={b.label}>
                    <div className={'medal ' + b.type}>
                      <Icon fill="currentColor" strokeWidth={2} />
                    </div>
                    <span>{b.label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass pr-panel progress-card">
            <header>
              <div className="panel-head">
                <ChartNoAxesColumn color="#7431df" strokeWidth={2.5} />
                <b>Weekly Progress</b>
              </div>
            </header>

            <div className="week-chart">
              <span className="y-label">Breaks</span>
              <div className="plot">
                <div className="gridlines">
                  {[10, 8, 6, 4, 2, 0].map((n) => (
                    <div key={n}><span>{n}</span></div>
                  ))}
                </div>
                <div className="bars">
                  {weekData.map((d) => (
                    <div className="bar-col" key={d.day}>
                      <b>{d.value}</b>
                      <i style={{ height: (d.value / 10) * 78 + '%' }} />
                      <span>{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="week-insight">
              <Info size={17} color="#6d34e0" />
              <span>You took 12% fewer idle hours than last week.</span>
            </div>
          </section>

          <section className="glass pr-panel account-card">
            <header>
              <div className="panel-head">
                <UserRound color="#7431df" strokeWidth={2.5} />
                <b>Account</b>
              </div>
            </header>

            <div className="account-list">
              <button type="button" className="account-row" onClick={() => onNavigate?.('Profile')}>
                <UserRound />
                <b>Personal Details</b>
                <ChevronRight className="chev" />
              </button>
              <button type="button" className="account-row" onClick={() => onNavigate?.('Settings')}>
                <ShieldCheck />
                <b>Privacy and Settings</b>
                <ChevronRight className="chev" />
              </button>
              <button type="button" className="account-row">
                <Download />
                <b>Export My Data</b>
                <ChevronRight className="chev" />
              </button>
              <button type="button" className="account-row danger">
                <Trash2 />
                <b>Delete My Data</b>
                <ChevronRight className="chev" />
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}