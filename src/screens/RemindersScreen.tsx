import { useEffect, useRef, useState } from 'react';
import {
  Home, ChartNoAxesColumn, BellRing, MessageCircle, UserRound, Settings,
  Search, ChevronDown, Minus, Square, X, Plus, ArrowRight, Eye, Droplet,
  PersonStanding, Heart, Pencil, SlidersHorizontal, Activity, CalendarDays,
  History, Zap, Brain, Clock3, ShieldCheck, Moon,
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { api } from '../lib/api';
import './reminders.css';

const TYPE_META: Record<string, { icon: any; tone: string; label: string }> = {
  eye: { icon: Eye, tone: 'violet', label: 'Eye Rest' },
  hydration: { icon: Droplet, tone: 'blue', label: 'Hydration' },
  movement: { icon: PersonStanding, tone: 'mint', label: 'Movement' },
  mindful: { icon: Heart, tone: 'pink', label: 'Mindful Check-in' },
};

const RULE_LABEL: Record<string, string> = {
  every_60_min: 'Every 1 hour',
  every_90_min: 'Every 90 min',
  every_120_min: 'Every 2 hours',
  daily: 'Daily',
};

const RULES = [
  { value: 'every_60_min', label: 'Every 1 hour' },
  { value: 'every_90_min', label: 'Every 90 min' },
  { value: 'every_120_min', label: 'Every 2 hours' },
  { value: 'daily', label: 'Daily' },
];

const TYPES = [
  { value: 'eye', label: 'Eye Rest' },
  { value: 'hydration', label: 'Hydration' },
  { value: 'movement', label: 'Movement' },
  { value: 'mindful', label: 'Mindful Check-in' },
];

function fmtTime(input?: string | null): string {
  if (!input) return '--:--';
  if (/^\d{2}:\d{2}$/.test(input)) {
    const [hh, mm] = input.split(':').map(Number);
    const ampm = hh < 12 ? 'AM' : 'PM';
    const h = hh % 12 || 12;
    return `${h}:${String(mm).padStart(2, '0')} ${ampm}`;
  }
  const d = new Date(input);
  return isNaN(d.getTime()) ? '--:--' : d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function fmtQuietTime(input?: string | null): string {
  if (!input) return '--:--';
  const formatted = fmtTime(input);
  return formatted.endsWith(':00 AM') || formatted.endsWith(':00 PM')
    ? formatted.replace(':00', '')
    : formatted;
}

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-rem" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" /><stop offset=".5" stopColor="#9a5bff" /><stop offset="1" stopColor="#5423d4" />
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
  const [ok, setOk] = useState(true);
  if (ok) return <img className="avatar" src={`${import.meta.env.BASE_URL}avatar-maryam.jpg`} alt="Profile" onError={() => setOk(false)} />;
  return (
    <svg viewBox="0 0 80 80" className="avatar" aria-label="Profile">
      <defs><clipPath id="avc-rem"><circle cx="40" cy="40" r="39" /></clipPath></defs>
      <g clipPath="url(#avc-rem)">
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

function Spark({ variant, tone }: { variant: number; tone: string }) {
  const sets = [[16,19,17,24,20,28,32,26,38],[18,24,22,30,26,35,31,42,46],[15,18,22,19,27,24,32,29,37]];
  const colors: Record<string, string> = { purple: '#8146e9', green: '#22b886', blue: '#3b82f6' };
  const data = sets[variant % 3].map((v, i) => ({ i, v }));
  return (
    <div className="rm-spark">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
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

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" className={'rm-toggle ' + (on ? 'on' : '')} aria-label={label} aria-pressed={on} onClick={onToggle}>
      <span />
    </button>
  );
}

export default function RemindersScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const [reminders, setReminders] = useState<any[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [dash, setDash] = useState<any>(null);
  const [cal, setCal] = useState<any>({
    connected: false, configured: false, connecting: false, connect_status: 'idle', in_meeting: false,
  });
  const [calBusy, setCalBusy] = useState(false);
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState<null | { mode: 'add' } | { mode: 'edit'; id: number }>(null);
  const [form, setForm] = useState({ type: 'eye', label: '', detail: '', repeat_rule: 'every_60_min', start_time: '09:00' });

  const lastQuietRef = useRef({ start: '19:00', end: '09:00' });

  const flash = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  const loadAll = async () => {
    try {
      const [r, n, s, d, c] = await Promise.all([
        api.get('/api/reminders'),
        api.get('/api/nudges/recent?limit=8'),
        api.get('/api/settings'),
        api.get('/api/dashboard/home'),
        api.get('/api/calendar/status').catch(() => null),
      ]);
      setReminders(r.reminders || []);
      setRecent(n.events || []);
      setSettings(s.settings || s || {});
      setDash(d);
      if (c) setCal(c);
    } catch {}
  };

  useEffect(() => {
    loadAll();
    const id = setInterval(loadAll, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (settings.quiet_start && settings.quiet_end) {
      lastQuietRef.current = { start: settings.quiet_start, end: settings.quiet_end };
    }
  }, [settings.quiet_start, settings.quiet_end]);

  const navItems = [
    [Home, 'Home'], [ChartNoAxesColumn, 'Analytics'], [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'], [UserRound, 'Profile'], [Settings, 'Settings'],
  ] as const;

  const toggleReminder = async (r: any) => {
    try { await api.patch(`/api/reminders/${r.id}`, { enabled: !r.enabled }); await loadAll(); }
    catch { flash('Could not update reminder'); }
  };

  const saveSetting = async (patch: Record<string, any>) => {
    try {
      await api.put('/api/settings', patch);
      setSettings((s: any) => ({ ...s, ...patch }));
      if (patch.quiet_start && patch.quiet_end) {
        lastQuietRef.current = { start: patch.quiet_start, end: patch.quiet_end };
      }
    } catch { flash('Could not save setting'); }
  };

  const respondNudge = async (status: 'done' | 'snoozed' | 'dismissed') => {
    const id = dash?.next_nudge?.id;
    if (!id) { flash('No pending nudge'); return; }
    try {
      await api.post(`/api/nudges/${id}/respond`, { status, snooze_min: status === 'snoozed' ? 10 : 0 });
      flash(status === 'done' ? 'Nudge completed' : status === 'snoozed' ? 'Snoozed for 10 min' : 'Nudge dismissed');
      await loadAll();
    } catch { flash('Nudge response failed'); }
  };

  const connectCalendar = async () => {
    setCalBusy(true);
    const popup = window.open('', '_blank');
    try {
      const res = await api.post('/api/calendar/connect');
      if (res?.ok) {
        const url = (res as any).auth_url;
        if (url && popup) {
          popup.location.href = url;
        } else if (url) {
          window.open(url, '_blank', 'noopener');
        } else {
          popup?.close();
          flash('URL terminal me print hua hai ? manually copy karein');
        }
        flash('Browser me Google login complete karein');
        setCal((c: any) => ({ ...c, connecting: true, connect_status: 'waiting_browser' }));
      } else {
        popup?.close();
        flash(res?.detail || 'Connect failed');
      }
      await loadAll();
    } catch {
      popup?.close();
      flash('Connect failed ? Google Client ID/Secret save hain?');
    } finally { setCalBusy(false); }
  };

  const disconnectCalendar = async () => {
    if (!window.confirm('Disconnect Google Calendar from NEXORA?')) return;
    setCalBusy(true);
    try {
      await api.post('/api/calendar/disconnect');
      flash('Google Calendar disconnected');
      await loadAll();
    } catch { flash('Disconnect failed'); }
    finally { setCalBusy(false); }
  };

  const openAdd = () => {
    setForm({ type: 'eye', label: 'New reminder', detail: '', repeat_rule: 'every_60_min', start_time: '09:00' });
    setModal({ mode: 'add' });
  };

  const openEdit = (r: any) => {
    setForm({ type: r.type, label: r.label, detail: r.detail || '', repeat_rule: r.repeat_rule, start_time: r.start_time });
    setModal({ mode: 'edit', id: r.id });
  };

  const saveModal = async () => {
    if (!form.label.trim()) { flash('Label is required'); return; }
    try {
      if (modal?.mode === 'add') {
        await api.post('/api/reminders', { ...form, enabled: true });
        flash('Reminder added');
      } else if (modal?.mode === 'edit') {
        await api.patch(`/api/reminders/${modal.id}`, {
          label: form.label, detail: form.detail, repeat_rule: form.repeat_rule, start_time: form.start_time,
        });
        flash('Reminder updated');
      }
      setModal(null);
      await loadAll();
    } catch { flash('Save failed'); }
  };

  const deleteModal = async () => {
    if (modal?.mode !== 'edit') return;
    try { await api.del(`/api/reminders/${modal.id}`); flash('Reminder deleted'); setModal(null); await loadAll(); }
    catch { flash('Delete failed'); }
  };

  const activeCount = reminders.filter((r) => r.enabled).length;
  const nudgesAccepted = dash?.metrics?.break_adherence_pct ?? 0;
  const todayIso = dash?.day || new Date().toISOString().slice(0, 10);
  const snoozedToday = recent.filter((e) => e.status === 'snoozed' && (e.responded_at || '').slice(0, 10) === todayIso).length;
  const quietOn = !!(settings.quiet_start && settings.quiet_end);
  const nextNudge = dash?.next_nudge || null;

  const quietStartDisplay = settings.quiet_start || lastQuietRef.current.start || '19:00';
  const quietEndDisplay = settings.quiet_end || lastQuietRef.current.end || '09:00';

  const isFalsey = (v: any) => v !== undefined && v !== null && v !== '' && ['0', 'false', 'no', 'off'].includes(String(v).toLowerCase());
  const pauseMeetings = !(isFalsey(settings.pause_in_meetings) || isFalsey(settings.pause_during_meetings));
  const togglePauseMeetings = () => {
    const next = !pauseMeetings;
    saveSetting({ pause_during_meetings: next, pause_in_meetings: next });
  };
  const calConnected = !!cal?.connected;
  const calConnecting = !!(cal?.connecting || cal?.connect_status === 'waiting_browser');
  const inMeeting = !!cal?.in_meeting;

  // authPollingReminders
  useEffect(() => {
    if (!calConnecting) return;
    let alive = true;
    const id = setInterval(async () => {
      try {
        const st: any = await api.get('/api/calendar/status');
        if (alive && st) setCal(st);
      } catch {}
    }, 1500);
    return () => { alive = false; clearInterval(id); };
  }, [calConnecting]);

  const lastAuthUrlRef = useRef<string | null>(null);
  useEffect(() => {
    if (calConnecting && cal?.auth_url && lastAuthUrlRef.current !== cal.auth_url) {
      lastAuthUrlRef.current = cal.auth_url;
      try { window.open(cal.auth_url, '_blank', 'noopener'); } catch {}
    }
  }, [calConnecting, cal?.auth_url]);

  useEffect(() => {
    if (!calConnecting) return;
    let stopped = false;
    const id = setInterval(async () => {
      try {
        const st: any = await api.get('/api/calendar/status');
        if (stopped) return;
        if (st) setCal(st);
      } catch {}
    }, 2000);
    return () => { stopped = true; clearInterval(id); };
  }, [calConnecting]);
  return (
    <div className={'reminders-page ' + (dark ? 'is-dark' : '')}>
      <style>{`
        .rm-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#2c1c6e;color:#fff;padding:8px 16px;border-radius:999px;font:700 12px 'Nunito Sans',sans-serif;z-index:200;box-shadow:0 8px 20px rgba(20,10,60,.3)}
        .rm-overlay{position:fixed;inset:0;background:rgba(30,15,80,.38);backdrop-filter:blur(4px);display:grid;place-items:center;z-index:150}
        .rm-modal{width:380px;background:#fff;border-radius:18px;padding:20px;color:#11165f;box-shadow:0 20px 50px rgba(20,10,60,.35)}
        .rm-modal h3{margin:0 0 12px;font-size:18px;font-weight:800}
        .rm-modal label{display:block;font-size:12px;font-weight:700;margin-bottom:8px}
        .rm-modal input,.rm-modal select{width:100%;margin-top:4px;height:34px;border-radius:10px;border:1px solid #c7b5f3;padding:0 10px;font-size:12.5px;color:#11165f}
        .rm-modal-actions{display:flex;gap:8px;margin-top:16px;justify-content:flex-end}
        .rm-btn{height:34px;padding:0 14px;border-radius:999px;font-size:12px;font-weight:800;cursor:pointer;border:1.5px solid #8a63e6;background:#fff;color:#11165f}
        .rm-btn-primary{border:0;padding:0 16px;background:linear-gradient(100deg,#7436e9,#5123cb);color:#fff;box-shadow:0 4px 10px rgba(80,40,200,.3)}
        .rm-btn-danger{border:1.5px solid #f3a4b0;background:#ffe9ed;color:#e22b48;margin-right:auto}
        .rm-empty{padding:14px;text-align:center;opacity:.7;font-size:12px}
        .rm-cal-pill{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border-radius:999px;border:0;background:linear-gradient(100deg,#7436e9,#5123cb);color:#fff;font:800 11px 'Nunito Sans',Arial;cursor:pointer;box-shadow:0 3px 8px rgba(80,40,200,.25);white-space:nowrap}
        .rm-cal-pill.connected{background:#d9f7ea;color:#0b6e51;box-shadow:none}
        .rm-cal-pill.connected i{width:7px;height:7px;border-radius:50%;background:#17c483}
        .rm-cal-pill:disabled{opacity:.55;cursor:not-allowed}
        .rm-auth-overlay{position:fixed;inset:0;background:rgba(30,15,80,.55);display:grid;place-items:center;z-index:999}
        .rm-auth-modal{background:#fff;border-radius:20px;padding:24px;text-align:center;max-width:360px;box-shadow:0 20px 60px rgba(20,10,60,.45);font-family:'Nunito Sans',Arial,sans-serif}
        .rm-auth-modal h3{margin:0 0 8px;color:#11165f;font-size:18px}
        .rm-auth-modal p{margin:0 0 16px;color:#4a3d7a;font-size:13px}
        .rm-auth-link{display:inline-block;background:linear-gradient(135deg,#7b57f0,#5b36d6);color:#fff;padding:12px 24px;border-radius:12px;font-weight:800;text-decoration:none;margin-bottom:10px}
        .rm-auth-cancel{display:block;margin:8px auto 0;background:transparent;border:0;color:#6b5a9e;font-size:12px;cursor:pointer}
      `}</style>

      <aside className="sidebar">
        <div className="mac-dots"><i /><i /><i /></div>
        <div className="brand"><Lotus /><b>NEXORA</b><span>Breathe - Focus - Thrive</span></div>
        <nav>
          {navItems.map(([I, n]) => (
            <div key={n} className={'navitem ' + (n === 'Reminders' ? 'active' : '')} onClick={() => onNavigate?.(n)} role="button" tabIndex={0}>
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
            <Avatar /><ChevronDown size={18} />
            <div className="win-controls" aria-hidden="true">
              <button type="button" tabIndex={-1}><Minus size={14} /></button>
              <button type="button" tabIndex={-1}><Square size={12} /></button>
              <button type="button" tabIndex={-1}><X size={14} /></button>
            </div>
          </div>
        </div>

        <div className="rm-header-row">
          <div className="heading"><h1>Reminders</h1><p>Smart nudges that adapt to your work rhythm</p></div>
          <button type="button" className="add-reminder-btn" onClick={openAdd}><Plus size={18} /> Add Reminder</button>
        </div>

        <div className="rm-metrics">
          <section className="glass rm-metric"><div className="rm-metric-icon violet"><CalendarDays size={25} /></div><div className="rm-metric-text"><span>Active Reminders</span><strong>{activeCount}</strong></div><Spark variant={0} tone="purple" /></section>
          <section className="glass rm-metric"><div className="rm-metric-icon mint"><Clock3 size={25} /></div><div className="rm-metric-text"><span>Nudges Accepted</span><strong>{nudgesAccepted}%</strong></div><Spark variant={1} tone="green" /></section>
          <section className="glass rm-metric"><div className="rm-metric-icon blue"><BellRing size={25} /></div><div className="rm-metric-text"><span>Snoozed Today</span><strong>{snoozedToday}</strong></div><Spark variant={2} tone="blue" /></section>
        </div>

        <div className="rm-grid">
          <section className="glass rm-panel my-reminders">
            <header><div><BellRing size={20} color="#7431df" /><b>My Reminders</b></div><button type="button">View All <ArrowRight size={14} /></button></header>
            <div className="rm-list">
              {reminders.map((r) => {
                const meta = TYPE_META[r.type] || TYPE_META.mindful;
                const Icon = meta.icon;
                return (
                  <div className="rm-row" key={r.id}>
                    <span className={'rm-ic ' + meta.tone}><Icon size={20} fill={r.type === 'movement' ? 'none' : 'currentColor'} strokeWidth={1.8} /></span>
                    <div className="rm-name"><b>{r.label}</b><span>{r.detail}</span></div>
                    <span className="rm-time">{fmtTime(r.next_due || r.start_time)}</span>
                    <span className="rm-repeat">{RULE_LABEL[r.repeat_rule] || r.repeat_rule}</span>
                    <Switch on={!!r.enabled} onToggle={() => toggleReminder(r)} label={`Toggle ${r.label}`} />
                    <button type="button" className="rm-edit" aria-label={`Edit ${r.label}`} onClick={() => openEdit(r)}><Pencil size={15} /></button>
                  </div>
                );
              })}
              {reminders.length === 0 && <div className="rm-empty">No reminders yet. Click â€œAdd Reminderâ€.</div>}
            </div>
          </section>

          <section className="glass rm-panel smart-timing">
            <header>
              <div><SlidersHorizontal size={20} color="#7431df" /><b>Smart Timing</b></div>
              {calConnected ? (
                <button type="button" className="rm-cal-pill connected" onClick={disconnectCalendar} disabled={calBusy} title="Click to disconnect Google Calendar">
                  <i /> Connected
                </button>
              ) : (
                <button type="button" className="rm-cal-pill" onClick={connectCalendar} disabled={calBusy || calConnecting}>
                  {calBusy || calConnecting ? 'Connectingâ€¦' : 'Connect Calendar'}
                </button>
              )}
            </header>
            <p className="rm-sub">Adaptive scheduling to fit your routine.</p>
            <div className="rm-smart-rows">
              <div className="rm-setting">
                <CalendarDays size={20} color="#6d34e0" />
                <div className="rm-setting-label">
                  Pause during meetings
                  <small>{calConnected && inMeeting ? 'Meeting active â€” nudges paused' : (calConnected ? '(Google Calendar synced)' : '(Connect Calendar above)')}</small>
                </div>
                <Switch on={pauseMeetings} onToggle={togglePauseMeetings} label="Pause during meetings" />
              </div>
              <div className="rm-setting">
                <Activity size={20} color="#6d34e0" />
                <div className="rm-setting-label">Adapt timing to my work rhythm</div>
                <Switch on={!!settings.smart_timing} onToggle={() => saveSetting({ smart_timing: !settings.smart_timing })} label="Adapt timing" />
              </div>
              <div className="rm-setting">
                <Moon size={20} color="#6d34e0" />
                <div className="rm-setting-label">
                  Quiet hours {fmtQuietTime(quietStartDisplay)} - {fmtQuietTime(quietEndDisplay)}
                </div>
                <Switch
                  on={quietOn}
                  onToggle={() =>
                    saveSetting(
                      quietOn
                        ? { quiet_start: '', quiet_end: '' }
                        : {
                            quiet_start: lastQuietRef.current.start || '19:00',
                            quiet_end: lastQuietRef.current.end || '09:00',
                          }
                    )
                  }
                  label="Quiet hours"
                />
              </div>
            </div>
            <div className="rm-learning"><Brain size={16} color="#6d34e0" /><span>NEXORA learns from Done / Snooze / Dismiss.</span></div>
          </section>

          <section className="glass rm-panel recent-activity">
            <header><div><History size={20} color="#7431df" /><b>Recent Activity</b></div><button type="button">View All <ArrowRight size={14} /></button></header>
            <div className="rm-activity-list">
              {recent.map((a) => {
                const meta = TYPE_META[a.type] || TYPE_META.mindful;
                const Icon = meta.icon;
                const label = a.label || meta.label;
                const statusLabel = a.status === 'done' ? 'Done' : a.status === 'snoozed' ? 'Snoozed' : 'Dismissed';
                return (
                  <div className="rm-act-row" key={a.id}>
                    <span className={'rm-ic-sm ' + meta.tone}><Icon size={16} fill={a.type === 'movement' ? 'none' : 'currentColor'} /></span>
                    <b>{label} · {fmtTime(a.responded_at)}</b>
                    <span className={'rm-status ' + a.status}>{statusLabel}</span>
                  </div>
                );
              })}
              {recent.length === 0 && <div className="rm-empty">No recent activity yet.</div>}
            </div>
          </section>

          <section className="glass rm-panel nudge-preview">
            <header><div><Zap size={20} color="#f2bb18" fill="#f2bb18" /><b>Nudge Preview</b></div></header>
            <div className="rm-nudge-box">
              <span className="rm-water-ic"><Droplet size={32} fill="#4d9df5" color="#4d9df5" /></span>
              <div><h3>{nextNudge?.title || 'No upcoming nudge'}</h3><p>{nextNudge?.reason || 'Nothing scheduled right now.'}</p></div>
            </div>
            <div className="rm-nudge-actions">
              <button type="button" className="primary" onClick={() => respondNudge('done')}>Done</button>
              <button type="button" onClick={() => respondNudge('snoozed')}>Snooze 10 min</button>
              <button type="button" onClick={() => respondNudge('dismissed')}>Dismiss</button>
            </div>
          </section>
        </div>
      </main>

      >Cancel</button>
          </div>
        </div>
      )}
      {toast && <div className="rm-toast">{toast}</div>}

      {modal && (
        <div className="rm-overlay">
          <div className="rm-modal">
            <h3>{modal.mode === 'add' ? 'Add Reminder' : 'Edit Reminder'}</h3>
            <label>Type
              <select disabled={modal.mode === 'edit'} value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </label>
            <label>Label
              <input value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} />
            </label>
            <label>Detail
              <input value={form.detail} onChange={(e) => setForm((f) => ({ ...f, detail: e.target.value }))} />
            </label>
            <label>Repeat
              <select value={form.repeat_rule} onChange={(e) => setForm((f) => ({ ...f, repeat_rule: e.target.value }))}>
                {RULES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </label>
            <label>Start time
              <input type="time" value={form.start_time} onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))} />
            </label>
            <div className="rm-modal-actions">
              {modal.mode === 'edit' && <button type="button" className="rm-btn rm-btn-danger" onClick={deleteModal}>Delete</button>}
              <button type="button" className="rm-btn" onClick={() => setModal(null)}>Cancel</button>
              <button type="button" className="rm-btn rm-btn-primary" onClick={saveModal}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



