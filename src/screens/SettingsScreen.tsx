import { useState } from 'react';
import {
  Home, ChartNoAxesColumn, BellRing, MessageCircle, UserRound, Settings,
  Search, ChevronDown, ChevronRight, Minus, Square, X, Moon, Sun,
  Eye, Lock, CalendarDays, Camera, Database, Download, Trash2, Zap,
  Palette, Info, RefreshCw, CircleHelp, FileText, AlertCircle, ShieldCheck,
} from 'lucide-react';
import './settings.css';

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-set" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" />
          <stop offset="0.5" stopColor="#9a5bff" />
          <stop offset="1" stopColor="#5423d4" />
        </linearGradient>
      </defs>
      <path d="M50 4C31 25 37 49 50 66C63 49 69 25 50 4Z" fill="url(#petal-set)" />
      <path d="M22 22C13 44 25 61 48 70C48 48 39 31 22 22Z" fill="url(#petal-set)" />
      <path d="M78 22C87 44 75 61 52 70C52 48 61 31 78 22Z" fill="url(#petal-set)" />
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
        <clipPath id="avclip-set"><circle cx="40" cy="40" r="39" /></clipPath>
        <linearGradient id="skin-set" x2="0" y2="1">
          <stop stopColor="#f6c7a9" /><stop offset="1" stopColor="#d98f70" />
        </linearGradient>
      </defs>
      <g clipPath="url(#avclip-set)">
        <rect width="80" height="80" fill="#e6d9f4" />
        <path d="M8 80Q8 52 40 50Q72 52 72 80" fill="#eef0f8" />
        <path d="M15 38Q12 4 40 4Q68 4 65 38L64 66H16Z" fill="#2a1e4a" />
        <ellipse cx="40" cy="34" rx="17" ry="21" fill="url(#skin-set)" />
        <path d="M20 30Q20 6 41 7Q62 8 62 30Q50 20 38 21Q28 26 20 30" fill="#2a1e4a" />
        <path d="M32 35q3-2 6 0m4 0q3-2 6 0" stroke="#2e2233" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M35 46q5 4 10 0" fill="none" stroke="#c4586a" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function ShieldBadge() {
  return (
    <svg className="shield-badge-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.2l8 3v5.6c0 5.2-3.4 9.4-8 11.2-4.6-1.8-8-6-8-11.2V5.2l8-3z"
        fill="#22A06B"
      />
      <path
        d="M8.4 11.8l2.6 2.6 4.8-5.2"
        stroke="#fff"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      className={'sp-switch ' + (on ? 'on' : '')}
      aria-label={label}
      aria-pressed={on}
      onClick={onToggle}
    >
      <span />
    </button>
  );
}

const ACCENTS = ['#7c3aed', '#3b82f6', '#ec4899', '#14b8a6', '#f97316'];

interface SettingsProps {
  onNavigate?: (screen: string) => void;
}

export default function SettingsScreen({ onNavigate }: SettingsProps) {
  const [search, setSearch] = useState('');

  // Reference shows Dark Mode ON in both places; page stays light (as in reference mockup)
  const [darkSwitch, setDarkSwitch] = useState(true);

  // Privacy toggles
  const [recordApps, setRecordApps] = useState(true);
  const [calendarSync, setCalendarSync] = useState(true);
  const [blinkDetection, setBlinkDetection] = useState(false);

  // Nudge preferences
  const [freq, setFreq] = useState(1);
  const [quietFrom, setQuietFrom] = useState('7 PM');
  const [quietTo, setQuietTo] = useState('9 AM');
  const [adaptTiming, setAdaptTiming] = useState(true);

  // Appearance
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [textSize, setTextSize] = useState<'Small' | 'Medium' | 'Large'>('Medium');

  // Chatbot
  const [useInsights, setUseInsights] = useState(true);
  const [saveHistory, setSaveHistory] = useState(true);

  const [toast, setToast] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const navItems = [
    [Home, 'Home'],
    [ChartNoAxesColumn, 'Analytics'],
    [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'],
    [UserRound, 'Profile'],
    [Settings, 'Settings'],
  ] as const;

  const freqPct = (freq / 2) * 100;

  return (
    <div className="settings-page">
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
              className={'navitem ' + (n === 'Settings' ? 'active' : '')}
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
          <div className="privacy-shield"><ShieldCheck size={20} color="#fff" strokeWidth={2.6} /></div>
          <div>
            <b>Data stays on this device - encrypted</b>
            <p>No keystrokes or screenshots recorded.</p>
          </div>
        </div>
        <button className="dark-toggle" type="button" onClick={() => setDarkSwitch(!darkSwitch)}>
          <Moon size={19} color="#ffe26a" fill="#ffe26a" />
          <span>Dark Mode</span>
          <i className={darkSwitch ? '' : 'off'} />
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

        <div className="sp-header-row">
          <div className="heading">
            <h1>Settings</h1>
            <p>Privacy, nudges and preferences, all in your control</p>
          </div>
          {toast && <div className="sp-toast">{toast}</div>}
        </div>

        {/* TOP ROW */}
        <div className="sp-top-row">
          {/* Privacy and Data */}
          <section className="glass sp-panel privacy-panel">
            <header>
              <div className="panel-head">
                <ShieldBadge />
                <b>Privacy and Data</b>
              </div>
              <span className="sp-safe-pill">
                <i /> All data stays on this device - encrypted (SQLite)
              </span>
            </header>

            <div className="sp-rows">
              <div className="sp-row">
                <span className="sp-ic violet"><Eye fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Record active app category only</span>
                <Switch on={recordApps} onToggle={() => setRecordApps((v) => !v)} label="Record active app category only" />
              </div>

              <div className="sp-row">
                <span className="sp-ic violet"><Lock fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Keystrokes and screenshots</span>
                <span className="sp-never">Never<br />recorded</span>
              </div>

              <div className="sp-row">
                <span className="sp-ic violet"><CalendarDays fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Google Calendar sync (meetings only)</span>
                <Switch on={calendarSync} onToggle={() => setCalendarSync((v) => !v)} label="Google Calendar sync" />
              </div>

              <div className="sp-row">
                <span className="sp-ic violet"><Camera fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Blink-rate detection (on-device camera, opt-in)</span>
                <Switch on={blinkDetection} onToggle={() => setBlinkDetection((v) => !v)} label="Blink-rate detection" />
              </div>
            </div>
          </section>

          {/* Your Data */}
          <section className="glass sp-panel data-panel">
            <header>
              <div className="panel-head">
                <Database color="#7431df" fill="#7431df" strokeWidth={1.8} />
                <b>Your Data</b>
              </div>
            </header>

            <div className="sp-data-buttons">
              <button type="button" className="sp-data-btn export" onClick={() => flash('Preparing data export...')}>
                <Download strokeWidth={2.2} />
                Export My Data
              </button>
              <button type="button" className="sp-data-btn danger" onClick={() => flash('Delete confirmation required')}>
                <Trash2 strokeWidth={2.2} />
                Delete My Data
              </button>
            </div>

            <div className="sp-data-note">
              <AlertCircle size={19} color="#11165f" fill="#11165f" stroke="#fff" strokeWidth={1.6} />
              <span>Deleting removes all local data<br />permanently.</span>
            </div>
          </section>
        </div>

        {/* BOTTOM ROW */}
        <div className="sp-bottom-row">
          {/* Nudge Preferences */}
          <section className="glass sp-panel">
            <header>
              <div className="panel-head">
                <Zap color="#f5b21b" fill="#f5b21b" strokeWidth={1.8} />
                <b>Nudge Preferences</b>
              </div>
            </header>

            <div className="sp-nudge-body">
              <div>
                <div className="sp-sub">Nudge Frequency</div>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={1}
                  value={freq}
                  onChange={(e) => setFreq(Number(e.target.value))}
                  className="sp-slider"
                  style={{
                    background: `linear-gradient(90deg, #7431df 0%, #7431df ${freqPct}%, #d8d0f1 ${freqPct}%, #d8d0f1 100%)`,
                  }}
                />
                <div className="sp-slider-labels">
                  {['Low', 'Medium', 'High'].map((l, i) => (
                    <button key={l} type="button" className={freq === i ? 'active' : ''} onClick={() => setFreq(i)}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="sp-sub">Quiet Hours</div>
                <div className="sp-quiet-row">
                  <div className="sp-quiet-box">
                    <Moon size={16} color="#7431df" fill="#7431df" />
                    <select value={quietFrom} onChange={(e) => setQuietFrom(e.target.value)}>
                      {['6 PM', '7 PM', '8 PM', '9 PM', '10 PM'].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                  <span className="sp-dash">-</span>
                  <div className="sp-quiet-box">
                    <Sun size={16} color="#f5b21b" fill="#f5b21b" />
                    <select value={quietTo} onChange={(e) => setQuietTo(e.target.value)}>
                      {['7 AM', '8 AM', '9 AM', '10 AM'].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              <div className="sp-adapt-row">
                <span className="sp-label">Adapt timing to my work rhythm</span>
                <Switch on={adaptTiming} onToggle={() => setAdaptTiming((v) => !v)} label="Adapt timing" />
              </div>
            </div>
          </section>

          {/* Appearance */}
          <section className="glass sp-panel">
            <header>
              <div className="panel-head">
                <Palette color="#7431df" fill="#7431df" strokeWidth={1.8} />
                <b>Appearance</b>
              </div>
            </header>

            <div className="sp-appearance-body">
              <div className="sp-row-line">
                <span className="sp-label">Dark Mode</span>
                <Switch on={darkSwitch} onToggle={() => setDarkSwitch((v) => !v)} label="Dark Mode" />
              </div>

              <div>
                <div className="sp-sub">Accent Colour</div>
                <div className="sp-swatches">
                  {ACCENTS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={'sp-swatch ' + (accent === c ? 'selected' : '')}
                      style={{ background: c }}
                      aria-label={`Accent ${c}`}
                      onClick={() => setAccent(c)}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="sp-sub">Text Size</div>
                <div className="sp-textsize">
                  {(['Small', 'Medium', 'Large'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={textSize === t ? 'active' : ''}
                      onClick={() => setTextSize(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Chatbot */}
          <section className="glass sp-panel">
            <header>
              <div className="panel-head">
                <MessageCircle color="#7431df" fill="#7431df" strokeWidth={1.8} />
                <b>Chatbot</b>
              </div>
            </header>

            <div className="sp-chatbot-body">
              <div className="sp-row-line">
                <span className="sp-label wrap">Use my wellness insights in chat</span>
                <Switch on={useInsights} onToggle={() => setUseInsights((v) => !v)} label="Use wellness insights" />
              </div>

              <div className="sp-row-line">
                <span className="sp-label wrap">Save chat history on this device</span>
                <Switch on={saveHistory} onToggle={() => setSaveHistory((v) => !v)} label="Save chat history" />
              </div>

              <div className="sp-info-box">
                <span className="sp-info-ic"><Info size={15} color="#6d34e0" strokeWidth={2.6} /></span>
                <span>General wellness support, not medical advice.</span>
              </div>
            </div>
          </section>

          {/* About */}
          <section className="glass sp-panel">
            <header>
              <div className="panel-head">
                <Info color="#7431df" fill="#7431df" strokeWidth={1.8} />
                <b>About</b>
              </div>
            </header>

            <div className="sp-about-body">
              <div className="sp-version">NEXORA v1.0.0</div>

              <button type="button" className="sp-update-btn" onClick={() => flash('You are on the latest version')}>
                <RefreshCw size={16} strokeWidth={2.6} />
                Check for updates
              </button>

              <div className="sp-about-links">
                <button type="button" className="sp-link-row">
                  <CircleHelp size={20} color="#6d34e0" strokeWidth={2.2} />
                  <b>Help</b>
                  <ChevronRight size={18} />
                </button>
                <button type="button" className="sp-link-row">
                  <FileText size={20} color="#6d34e0" strokeWidth={2.2} />
                  <b>Terms</b>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}