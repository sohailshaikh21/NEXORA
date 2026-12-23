import { useEffect, useState } from 'react';
import {
  Home, ChartNoAxesColumn, BellRing, MessageCircle, UserRound, Settings,
  Search, ChevronDown, ChevronRight, Minus, Square, X, Moon, Sun, Eye, Lock,
  CalendarDays, Camera, Database, Download, Trash2, Zap, Palette, Info,
  RefreshCw, CircleHelp, FileText, AlertCircle, ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import './settings.css';

const ACCENTS = ['#7c3aed', '#3b82f6', '#ec4899', '#14b8a6', '#f97316'];

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-set" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" /><stop offset=".5" stopColor="#9a5bff" /><stop offset="1" stopColor="#5423d4" />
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

function Avatar() {
  const [ok, setOk] = useState(true);
  if (ok) return <img className="avatar" src={`${import.meta.env.BASE_URL}avatar-maryam.jpg`} alt="Profile" onError={() => setOk(false)} />;
  return (
    <svg viewBox="0 0 80 80" className="avatar" aria-label="Profile">
      <defs><clipPath id="avc-set"><circle cx="40" cy="40" r="39" /></clipPath></defs>
      <g clipPath="url(#avc-set)">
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

function ShieldBadge() {
  return (
    <svg className="shield-badge-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.2l8 3v5.6c0 5.2-3.4 9.4-8 11.2-4.6-1.8-8-6-8-11.2V5.2l8-3z" fill="#22A06B" />
      <path d="M8.4 11.8l2.6 2.6 4.8-5.2" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" className={'sp-switch ' + (on ? 'on' : '')} aria-label={label} aria-pressed={on} onClick={onToggle}>
      <span />
    </button>
  );
}

function to24(display: string): string {
  const m = display.trim().match(/^(\d{1,2})\s*(AM|PM)$/i);
  if (!m) return display;
  let h = Number(m[1]) % 12;
  if (m[2].toUpperCase() === 'PM') h += 12;
  return String(h).padStart(2, '0') + ':00';
}

function toDisplay(t: string | undefined, fb: string): string {
  if (!t) return fb;
  const mm = t.match(/^(\d{1,2}):\d{2}$/);
  if (!mm) return fb;
  const h = Number(mm[1]);
  return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
}

export default function SettingsScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const [s, setS] = useState<any>({});
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');

  // ---- AI (LLM) settings state ----
  const [llm, setLlm] = useState<any>({
    provider: 'rules', model: '', key_configured: false, key_hint: null,
  });
  const [llmProvider, setLlmProvider] = useState('rules');
  const [llmModel, setLlmModel] = useState('');
  const [llmKey, setLlmKey] = useState('');
  const [llmBusy, setLlmBusy] = useState(false);
  const [llmMsg, setLlmMsg] = useState('');

  const flash = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  const load = async () => {
    try { const r = await api.get('/api/settings'); setS(r.settings || {}); } catch {}
  };

  const loadLlm = async () => {
    try {
      const r = await api.get('/api/settings/llm');
      setLlm(r);
      setLlmProvider(r.provider || 'rules');
      setLlmModel(r.model || '');
    } catch {}
  };

  useEffect(() => { load(); loadLlm(); }, []);

  const put = async (patch: Record<string, any>) => {
    setS((p: any) => ({ ...p, ...patch }));
    try { await api.put('/api/settings', patch); } catch { flash('Could not save'); }
  };

  const saveLlm = async () => {
    setLlmBusy(true); setLlmMsg('');
    try {
      const body: Record<string, any> = { provider: llmProvider, model: llmModel.trim() };
      if (llmKey.trim()) body.api_key = llmKey.trim();
      const r = await api.post('/api/settings/llm', body);
      setLlm(r);
      setLlmKey('');
      setLlmMsg('Saved');
      flash('AI settings saved');
    } catch { setLlmMsg('Save failed'); }
    finally { setLlmBusy(false); }
  };

  const testLlm = async () => {
    setLlmBusy(true); setLlmMsg('');
    try {
      const r = await api.post('/api/settings/llm/test');
      setLlmMsg(r.ok ? 'Connection OK' : `Failed: ${r.error || 'unknown'}`);
    } catch { setLlmMsg('Test failed'); }
    finally { setLlmBusy(false); }
  };

  const exportData = async () => {
    try {
      const res = await api.get('/api/data/export');
      const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `nexora-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      flash('Data exported');
    } catch { flash('Export failed'); }
  };

  const deleteData = async () => {
    if (!window.confirm('Delete all local NEXORA data permanently?')) return;
    try { await api.post('/api/data/delete'); flash('Data deleted'); await load(); }
    catch { flash('Delete failed'); }
  };

  const navItems = [
    [Home, 'Home'], [ChartNoAxesColumn, 'Analytics'], [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'], [UserRound, 'Profile'], [Settings, 'Settings'],
  ] as const;

  const freqIdx = ['low', 'medium', 'high'].indexOf(String(s.nudge_frequency || 'medium').toLowerCase());
  const freq = Math.max(0, freqIdx);
  const freqPct = (freq / 2) * 100;
  const dark = !!s.dark_mode;

  return (
    <div className="settings-page">
      <aside className="sidebar">
        <div className="mac-dots"><i /><i /><i /></div>
        <div className="brand"><Lotus /><b>NEXORA</b><span>Breathe - Focus - Thrive</span></div>
        <nav>
          {navItems.map(([I, n]) => (
            <div key={n} className={'navitem ' + (n === 'Settings' ? 'active' : '')} onClick={() => onNavigate?.(n)} role="button" tabIndex={0}>
              <I size={22} strokeWidth={2.4} /><span>{n}</span>{n === 'Reminders' && <em>2</em>}
            </div>
          ))}
        </nav>
        <div className="privacy">
          <div className="privacy-shield"><ShieldCheck size={20} color="#fff" strokeWidth={2.6} /></div>
          <div><b>Data stays on this device - encrypted</b><p>No keystrokes or screenshots recorded.</p></div>
        </div>
        <button className="dark-toggle" type="button" onClick={() => put({ dark_mode: !dark })}>
          <Moon size={19} color="#ffe26a" fill="#ffe26a" /><span>Dark Mode</span><i className={dark ? '' : 'off'} />
        </button>
      </aside>

      <main className="main">
        <div className="an-topbar">
          <div className="search"><Search size={19} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search anything...  (Ctrl + K)" /></div>
          <div className="topright">
            <div className="bell-wrap"><BellRing size={23} /><b className="badge">2</b></div>
            <Avatar /><ChevronDown size={18} />
            <div className="win-controls" aria-hidden="true">
              <button type="button" tabIndex={-1}><Minus size={14} /></button>
              <button type="button" tabIndex={-1}><Square size={12} /></button>
              <button type="button" tabIndex={-1}><X size={14} /></button>
            </div>
          </div>
        </div>

        <div className="sp-header-row">
          <div className="heading"><h1>Settings</h1><p>Privacy, nudges and preferences, all in your control</p></div>
          {toast && <div className="sp-toast">{toast}</div>}
        </div>

        <div className="sp-top-row">
          <section className="glass sp-panel privacy-panel">
            <header>
              <div className="panel-head"><ShieldBadge /><b>Privacy and Data</b></div>
              <span className="sp-safe-pill"><i /> All data stays on this device - encrypted (SQLite)</span>
            </header>
            <div className="sp-rows">
              <div className="sp-row">
                <span className="sp-ic violet"><Eye fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Record active app category only</span>
                <Switch on={s.consent_track_apps !== false} onToggle={() => put({ consent_track_apps: !(s.consent_track_apps !== false) })} label="Record active app" />
              </div>
              <div className="sp-row">
                <span className="sp-ic violet"><Lock fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Keystrokes and screenshots</span>
                <span className="sp-never">Never<br />recorded</span>
              </div>
              <div className="sp-row">
                <span className="sp-ic violet"><CalendarDays fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Google Calendar sync (meetings only)</span>
                <Switch on={s.consent_calendar !== false} onToggle={() => put({ consent_calendar: !(s.consent_calendar !== false) })} label="Calendar sync" />
              </div>
              <div className="sp-row">
                <span className="sp-ic violet"><Camera fill="currentColor" strokeWidth={1.6} /></span>
                <span className="sp-label">Blink-rate detection (on-device camera, opt-in)</span>
                <Switch on={!!s.consent_blink} onToggle={() => put({ consent_blink: !s.consent_blink, blink_detection: !s.consent_blink })} label="Blink detection" />
              </div>
            </div>
          </section>

          <section className="glass sp-panel data-panel">
            <header><div className="panel-head"><Database color="#7431df" fill="#7431df" strokeWidth={1.8} /><b>Your Data</b></div></header>
            <div className="sp-data-buttons">
              <button type="button" className="sp-data-btn export" onClick={exportData}><Download strokeWidth={2.2} />Export My Data</button>
              <button type="button" className="sp-data-btn danger" onClick={deleteData}><Trash2 strokeWidth={2.2} />Delete My Data</button>
            </div>
            <div className="sp-data-note">
              <AlertCircle size={19} color="#11165f" fill="#11165f" stroke="#fff" strokeWidth={1.6} />
              <span>Deleting removes all local data<br />permanently.</span>
            </div>
          </section>
        </div>

        <div className="sp-bottom-row">
          <section className="glass sp-panel">
            <header><div className="panel-head"><Zap color="#f5b21b" fill="#f5b21b" strokeWidth={1.8} /><b>Nudge Preferences</b></div></header>
            <div className="sp-nudge-body">
              <div>
                <div className="sp-sub">Nudge Frequency</div>
                <input
                  type="range" min={0} max={2} step={1} value={freq}
                  onChange={(e) => put({ nudge_frequency: ['low', 'medium', 'high'][Number(e.target.value)] })}
                  className="sp-slider"
                  style={{ background: `linear-gradient(90deg,#7431df 0%,#7431df ${freqPct}%,#d8d0f1 ${freqPct}%,#d8d0f1 100%)` }}
                />
                <div className="sp-slider-labels">
                  {['Low', 'Medium', 'High'].map((l, i) => (
                    <button key={l} type="button" className={freq === i ? 'active' : ''} onClick={() => put({ nudge_frequency: ['low', 'medium', 'high'][i] })}>{l}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="sp-sub">Quiet Hours</div>
                <div className="sp-quiet-row">
                  <div className="sp-quiet-box">
                    <Moon size={16} color="#7431df" fill="#7431df" />
                    <select value={toDisplay(s.quiet_start, '7 PM')} onChange={(e) => put({ quiet_start: to24(e.target.value) })}>
                      {['6 PM', '7 PM', '8 PM', '9 PM', '10 PM'].map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                  <span className="sp-dash">-</span>
                  <div className="sp-quiet-box">
                    <Sun size={16} color="#f5b21b" fill="#f5b21b" />
                    <select value={toDisplay(s.quiet_end, '9 AM')} onChange={(e) => put({ quiet_end: to24(e.target.value) })}>
                      {['7 AM', '8 AM', '9 AM', '10 AM'].map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
              <div className="sp-adapt-row">
                <span className="sp-label">Adapt timing to my work rhythm</span>
                <Switch on={s.smart_timing !== false} onToggle={() => put({ smart_timing: !(s.smart_timing !== false) })} label="Adapt timing" />
              </div>
            </div>
          </section>

          <section className="glass sp-panel">
            <header><div className="panel-head"><Palette color="#7431df" fill="#7431df" strokeWidth={1.8} /><b>Appearance</b></div></header>
            <div className="sp-appearance-body">
              <div className="sp-row-line">
                <span className="sp-label">Dark Mode</span>
                <Switch on={dark} onToggle={() => put({ dark_mode: !dark })} label="Dark Mode" />
              </div>
              <div>
                <div className="sp-sub">Accent Colour</div>
                <div className="sp-swatches">
                  {ACCENTS.map((c) => (
                    <button key={c} type="button" className={'sp-swatch ' + ((s.accent_color || ACCENTS[0]) === c ? 'selected' : '')} style={{ background: c }} aria-label={`Accent ${c}`} onClick={() => put({ accent_color: c })} />
                  ))}
                </div>
              </div>
              <div>
                <div className="sp-sub">Text Size</div>
                <div className="sp-textsize">
                  {(['Small', 'Medium', 'Large'] as const).map((t) => (
                    <button key={t} type="button" className={String(s.text_size || 'medium').toLowerCase() === t.toLowerCase() ? 'active' : ''} onClick={() => put({ text_size: t.toLowerCase() })}>{t}</button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="glass sp-panel chatbot-panel">
            <header><div className="panel-head"><MessageCircle color="#7431df" fill="#7431df" strokeWidth={1.8} /><b>Chatbot</b></div></header>
            <div className="sp-chatbot-body">
              <div className="sp-row-line">
                <span className="sp-label wrap">Use my wellness insights in chat</span>
                <Switch on={s.use_insights_in_chat !== false} onToggle={() => put({ use_insights_in_chat: !(s.use_insights_in_chat !== false) })} label="Use insights" />
              </div>
              <div className="sp-row-line">
                <span className="sp-label wrap">Save chat history on this device</span>
                <Switch on={s.save_chat_history !== false} onToggle={() => put({ save_chat_history: !(s.save_chat_history !== false) })} label="Save chat history" />
              </div>

              <div className="sp-sub sp-llm-title">AI Provider</div>
              <div className="sp-llm-form">
                <div className={'sp-llm-row ' + (llmProvider === 'rules' ? 'single' : '')}>
                  <select
                    className="sp-llm-input"
                    value={llmProvider}
                    onChange={(e) => setLlmProvider(e.target.value)}
                  >
                    <option value="rules">Local rules</option>
                    <option value="openai">OpenAI</option>
                    <option value="gemini">Google Gemini</option>
                  </select>

                  {llmProvider !== 'rules' && (
                    <input
                      className="sp-llm-input"
                      value={llmModel}
                      onChange={(e) => setLlmModel(e.target.value)}
                      placeholder={llmProvider === 'openai' ? 'gpt-4o-mini' : 'gemini-3.1-flash-lite'}
                    />
                  )}
                </div>

                {llmProvider !== 'rules' && (
                  <input
                    className="sp-llm-input"
                    type="password"
                    value={llmKey}
                    onChange={(e) => setLlmKey(e.target.value)}
                    placeholder={
                      llm.key_configured
                        ? `Saved ${llm.key_hint}`
                        : 'Paste API key'
                    }
                  />
                )}

                <div className="sp-llm-actions">
                  <button type="button" className="sp-llm-btn" onClick={saveLlm} disabled={llmBusy}>
                    {llmBusy ? 'Saving…' : 'Save'}
                  </button>
                  {llmProvider !== 'rules' && (
                    <button type="button" className="sp-llm-btn ghost" onClick={testLlm} disabled={llmBusy}>
                      Test
                    </button>
                  )}
                </div>

                {llmMsg && <div className="sp-llm-msg">{llmMsg}</div>}
              </div>

              <div className="sp-info-box compact">
                <span className="sp-info-ic"><Info size={13} color="#6d34e0" strokeWidth={2.6} /></span>
                <span>Only chat messages go to AI. Not medical advice.</span>
              </div>
            </div>
          </section>

          <section className="glass sp-panel">
            <header><div className="panel-head"><Info color="#7431df" fill="#7431df" strokeWidth={1.8} /><b>About</b></div></header>
            <div className="sp-about-body">
              <div className="sp-version">NEXORA v1.0.0</div>
              <button type="button" className="sp-update-btn" onClick={() => flash('You are on the latest version')}><RefreshCw size={16} strokeWidth={2.6} />Check for updates</button>
              <div className="sp-about-links">
                <button type="button" className="sp-link-row"><CircleHelp size={20} color="#6d34e0" strokeWidth={2.2} /><b>Help</b><ChevronRight size={18} /></button>
                <button type="button" className="sp-link-row"><FileText size={20} color="#6d34e0" strokeWidth={2.2} /><b>Terms</b><ChevronRight size={18} /></button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}