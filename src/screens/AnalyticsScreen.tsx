import { useEffect, useState } from 'react';
import {
  Search, BellRing, ChevronDown, Home, ChartNoAxesColumn, MessageCircle,
  UserRound, Settings, ShieldCheck, Moon, Download, Clock3, Coffee, Target,
  ChartLine, PieChart, CalendarDays, Sparkles, Eye, Trophy, Minus, Square, X,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, LabelList, ReferenceLine, PieChart as RePieChart, Pie,
} from 'recharts';
import { api } from '../lib/api';
import './analytics.css';

type Range = 'day' | 'week' | 'month';

const fallbackTrend = [
  { day: 'Mon', hours: 5.2 }, { day: 'Tue', hours: 4.7 }, { day: 'Wed', hours: 5.8 },
  { day: 'Thu', hours: 5.1 }, { day: 'Fri', hours: 6.2 }, { day: 'Sat', hours: 4.8 },
  { day: 'Sun', hours: 5.2 },
];
const fallbackAdherence = [82, 75, 78, 80, 76, 73, 79].map((v, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  value: v,
}));
const fallbackHeat = [
  [1, 1, 2, 3, 2, 2, 1, 1, 1, 1],
  [1, 1, 2, 3, 3, 2, 1, 1, 1, 1],
  [1, 2, 2, 3, 3, 2, 1, 1, 1, 0],
  [1, 1, 2, 2, 3, 2, 1, 1, 0, 0],
  [0, 1, 2, 3, 2, 1, 1, 0, 0, 0],
  [0, 0, 1, 2, 1, 1, 0, 0, 0, 0],
  [0, 0, 1, 1, 1, 0, 0, 0, 0, 0],
];
const fallbackSplit = [
  { name: 'Focus', value: 62, dur: '23h 45m', color: '#7B57F0' },
  { name: 'Meeting', value: 23, dur: '8h 50m', color: '#3B82F6' },
  { name: 'Idle', value: 15, dur: '5h 45m', color: '#A9A5C0' },
];
const SPLIT_COLORS: Record<string, string> = {
  Focus: '#7B57F0',
  Meeting: '#3B82F6',
  Idle: '#A9A5C0',
};

function Lotus() {
  return (
    <svg className="lotus" viewBox="0 0 100 84" aria-hidden="true">
      <defs>
        <linearGradient id="petal-an" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d7b8ff" />
          <stop offset="0.5" stopColor="#9a5bff" />
          <stop offset="1" stopColor="#5423d4" />
        </linearGradient>
      </defs>
      <path d="M50 4C31 25 37 49 50 66C63 49 69 25 50 4Z" fill="url(#petal-an)" />
      <path d="M22 22C13 44 25 61 48 70C48 48 39 31 22 22Z" fill="url(#petal-an)" />
      <path d="M78 22C87 44 75 61 52 70C52 48 61 31 78 22Z" fill="url(#petal-an)" />
      <path d="M7 44C8 61 24 74 47 76C38 58 25 47 7 44Z" fill="#8b4df0" />
      <path d="M93 44C92 61 76 74 53 76C62 58 75 47 93 44Z" fill="#8b4df0" />
      <path d="M50 44C39 57 42 69 50 80C58 69 61 57 50 44Z" fill="#f2eaff" opacity=".95" />
    </svg>
  );
}

function Avatar() {
  const [ok, setOk] = useState(true);
  if (ok) {
    return <img className="avatar" src={`${import.meta.env.BASE_URL}avatar-maryam.jpg`} alt="Profile" onError={() => setOk(false)} />;
  }
  return (
    <svg viewBox="0 0 80 80" className="avatar" aria-label="Profile">
      <defs>
        <clipPath id="avclip-an"><circle cx="40" cy="40" r="39" /></clipPath>
      </defs>
      <g clipPath="url(#avclip-an)">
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

function SparkArea({ data, color, id }: { data: number[]; color: string; id: string }) {
  const d = data.map((v, i) => ({ i, v }));
  return (
    <div className="spark">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={d} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2.6} fill={`url(#${id})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface AnalyticsProps {
  onNavigate?: (screen: string) => void;
}

export default function AnalyticsScreen({ onNavigate }: AnalyticsProps) {
  const [range, setRange] = useState<Range>('week');
  const [data, setData] = useState<any>(null);
  const [search, setSearch] = useState('');

  const handleExport = () => {
    if (!data) return;
    const lines: string[] = [];
    lines.push('Metric,Value');
    lines.push('Avg Screen Time,' + (data.metrics?.avg_screen_time_label || '0m'));
    lines.push('Break Adherence,' + (data.metrics?.break_adherence_pct ?? 0) + '%');
    lines.push('Avg Focus Session,' + (data.metrics?.avg_focus_session_min ?? 0) + ' min');
    lines.push('Nudges Accepted,' + (data.metrics?.nudges_accepted_pct ?? 0) + '%');
    lines.push('');
    lines.push('Day,Screen Time (min)');
    for (const t of (data.screen_time_trend || [])) {
      lines.push(t.day + ',' + (t.min ?? 0));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'nexora-analytics-' + range + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await api.get(`/api/dashboard/analytics?range=${range}`);
        if (!alive) return;
        setData(res);
      } catch {
        // fallback stays
      }
    };
    load();
    const id = setInterval(load, 15000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [range]);

  // Derived data with fallbacks
  const metrics = data?.metrics || {};
  const avgScreen = metrics.avg_screen_time_label || '0m';
  const adherencePct = metrics.break_adherence_pct ?? 0;
  const avgFocus = metrics.avg_focus_session_min ?? 0;
  const nudgesAccepted = metrics.nudges_accepted_pct ?? 0;

  const trendData = data?.screen_time_trend?.length
    ? data.screen_time_trend.map((t: any) => ({
        day: new Date(t.day + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
        hours: +(t.min / 60).toFixed(1),
      }))
    : fallbackTrend;

  const trendMax = Math.max(1, ...trendData.map((d: any) => Number(d.hours) || 0));
  const yMax = Math.max(1, Math.ceil(trendMax * 1.15));
  const yTicks = Array.from({ length: 5 }, (_, i) => +((yMax * i) / 4).toFixed(2));

  const splitParts = data?.time_split?.parts?.length
    ? data.time_split.parts.map((p: any) => ({
        name: p.name,
        value: p.value,
        dur: p.duration,
        color: SPLIT_COLORS[p.name] || '#7B57F0',
      }))
    : fallbackSplit;

  const splitTotal = data?.time_split?.total_label || '0m';

  const adherenceData = data?.break_adherence_by_day?.length
    ? data.break_adherence_by_day
    : fallbackAdherence;

  const heatGrid = data?.productive_hours?.grid?.length
    ? data.productive_hours.grid
    : fallbackHeat;

  const heatDays = data?.productive_hours?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const heatHours = data?.productive_hours?.hours?.length
    ? data.productive_hours.hours.map((h: any) => {
        const n = parseInt(String(h), 10);
        if (n === 0) return '12 AM';
        if (n < 12) return `${n} AM`;
        if (n === 12) return '12 PM';
        return `${n - 12} PM`;
      })
    : ['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM'];

  const insights = data?.insights?.length
    ? data.insights
    : [
        'You accept more nudges between 11 AM and 1 PM.',
        'Longest focus streak: 2h 40m on Wednesday.',
        'Eye-rest reminders are snoozed most after 4 PM.',
      ];

  const navItems = [
    [Home, 'Home'],
    [ChartNoAxesColumn, 'Analytics'],
    [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'],
    [UserRound, 'Profile'],
    [Settings, 'Settings'],
  ] as const;

  return (
    <div className="analytics-page">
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
              className={'navitem ' + (n === 'Analytics' ? 'active' : '')}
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
        <div className="dark-toggle">
          <Moon size={19} color="#ffe26a" fill="#ffe26a" />
          <span>Dark Mode</span>
          <i />
        </div>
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
            <Avatar />
            <ChevronDown size={18} />
            <div className="win-controls" aria-hidden="true">
              <button type="button" tabIndex={-1}><Minus size={14} /></button>
              <button type="button" tabIndex={-1}><Square size={12} /></button>
              <button type="button" tabIndex={-1}><X size={14} /></button>
            </div>
          </div>
        </div>

        <div className="an-header-row">
          <div className="heading">
            <h1>Analytics</h1>
            <p>Understand your work and wellness patterns</p>
          </div>
          <div className="controls-wrap">
            <div className="controls">
              <button
                type="button"
                className={range === 'day' ? 'week' : ''}
                onClick={() => setRange('day')}
              >
                Day
              </button>
              <button
                type="button"
                className={range === 'week' ? 'week' : ''}
                onClick={() => setRange('week')}
              >
                Week
              </button>
              <button
                type="button"
                className={range === 'month' ? 'week' : ''}
                onClick={() => setRange('month')}
              >
                Month
              </button>
            </div>
            <span className="ctrl-divider" />
            <button type="button" className="export" onClick={handleExport}>
              <Download size={15} /> Export
            </button>
          </div>
        </div>

        <div className="metrics">
          <section className="metric glass">
            <div className="metric-icon violet"><Clock3 size={25} /></div>
            <div className="metric-text">
              <span>Avg Screen Time / Day</span>
              <strong>{avgScreen}</strong>
            </div>
            <SparkArea id="sp1" color="#8146e9" data={[20, 18, 24, 21, 30, 26, 34, 32, 42]} />
          </section>

          <section className="metric glass">
            <div className="metric-icon mint"><Coffee size={25} /></div>
            <div className="metric-text">
              <span>Break Adherence</span>
              <strong>{adherencePct}%</strong>
            </div>
            <SparkArea id="sp2" color="#22b886" data={[18, 22, 20, 28, 25, 34, 30, 39, 44]} />
          </section>

          <section className="metric glass">
            <div className="metric-icon violet"><Target size={25} /></div>
            <div className="metric-text">
              <span>Avg Focus Session</span>
              <strong>{avgFocus} min</strong>
            </div>
            <SparkArea id="sp3" color="#8146e9" data={[16, 20, 23, 21, 29, 26, 35, 32, 40]} />
          </section>

          <section className="metric glass">
            <div className="metric-icon blue"><BellRing size={25} /></div>
            <div className="metric-text">
              <span>Nudges Accepted</span>
              <strong>{nudgesAccepted}%</strong>
            </div>
            <SparkArea id="sp4" color="#6d4ae8" data={[15, 22, 19, 27, 24, 33, 29, 37, 42]} />
          </section>
        </div>

        <div className="rowtop">
          <section className="panel trend glass">
            <header>
              <div><ChartLine size={20} color="#7431df" /><b>Screen Time Trend</b></div>
              <button type="button">This {range === 'day' ? 'Day' : range === 'week' ? 'Week' : 'Month'} ⌄</button>
            </header>
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 14, right: 12, left: 6, bottom: 2 }}>
                  <defs>
                    <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8c4ce9" stopOpacity={0.38} />
                      <stop offset="100%" stopColor="#8c4ce9" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#d7cbed" vertical strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fill: '#11105b', fontSize: 11, fontWeight: 600 }} axisLine={{ stroke: '#b8a9d5' }} />
                  <YAxis domain={[0, yMax]} ticks={yTicks} tickFormatter={(v) => v + 'h'} tick={{ fill: '#11105b', fontSize: 10.5 }} axisLine={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#7134dc"
                    strokeWidth={2.8}
                    fill="url(#trendFill)"
                    dot={{ r: 4, fill: '#fff', stroke: '#7134dc', strokeWidth: 2.6 }}
                    activeDot={{ r: 5, fill: '#fff', stroke: '#7134dc', strokeWidth: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel split glass">
            <header>
              <div><PieChart size={20} color="#7431df" /><b>Time Split</b></div>
            </header>
            <div className="splitbody">
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={splitParts}
                      dataKey="value"
                      innerRadius="58%"
                      outerRadius="90%"
                      paddingAngle={1.5}
                      stroke="none"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {splitParts.map((s: any, i: number) => <Cell key={i} fill={s.color} />)}
                    </Pie>
                  </RePieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{splitTotal}</strong>
                  <span>Total Time<br />(This {range === 'day' ? 'Day' : range === 'week' ? 'Week' : 'Month'})</span>
                </div>
              </div>
              <div className="legend">
                {splitParts.map((s: any) => (
                  <p key={s.name}>
                    <i style={{ background: s.color }} />
                    {s.name}
                    <b>{s.value}% ({s.dur})</b>
                  </p>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="rowbottom">
          <section className="panel adherence glass">
            <header>
              <div><ChartNoAxesColumn size={18} color="#7431df" /><b>Break Adherence by Day</b></div>
            </header>
            <div className="barwrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adherenceData} margin={{ top: 18, right: 8, left: 2, bottom: 0 }}>
                  <CartesianGrid stroke="#d9cfee" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#11105b', fontSize: 10.5, fontWeight: 600 }} />
                  <YAxis domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} tickFormatter={(v) => v + '%'} tick={{ fill: '#11105b', fontSize: 10 }} />
                  <ReferenceLine y={80} stroke="#22A06B" strokeDasharray="4 4" strokeWidth={1.5} />
                  <Bar dataKey="value" fill="#8745e8" radius={[5, 5, 0, 0]} barSize={22}>
                    <LabelList dataKey="value" position="top" formatter={(v: any) => `${v}%`} style={{ fontSize: 9.5, fontWeight: 700, fill: '#11105b' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="target">Target: 80%</div>
            </div>
          </section>

          <section className="panel heatmap glass">
            <header>
              <div><CalendarDays size={18} color="#7431df" /><b>Best Productive Hours</b></div>
            </header>
            <div className="heat-wrap">
              <span className="heat-ylabel">Day</span>
              <div className="heat-main">
                <div className="heatbody">
                  <div className="daylabels">
                    {heatDays.map((d: string) => <span key={d}>{d}</span>)}
                  </div>
                  <div className="heatgrid">
                    {heatGrid.flatMap((row: number[], r: number) =>
                      row.map((v, c) => <i key={`${r}-${c}`} className={`h${v}`} />)
                    )}
                  </div>
                </div>
                <div className="hours">
                  {['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM'].map((h) => (
                    <span key={h}>{h}</span>
                  ))}
                </div>
                <div className="heat-xlabel">Time (hours)</div>
              </div>
            </div>
            <div className="heatlegend">
              Low
              <span style={{ background: '#e9e2fb' }} />
              <span style={{ background: '#cbb5f7' }} />
              <span style={{ background: '#a77df2' }} />
              <span style={{ background: '#8249e9' }} />
              <span style={{ background: '#5f22d4' }} />
              High
            </div>
          </section>

          <section className="panel insights glass">
            <header>
              <div><Sparkles size={18} color="#7431df" /><b>Weekly Insights</b></div>
            </header>
            <div className="insights-list">
              <article>
                <span className="ins-ic purple"><Clock3 size={16} /></span>
                <p>{insights[0]}</p>
              </article>
              <article>
                <span className="ins-ic yellow"><Trophy size={16} /></span>
                <p>{insights[1] || 'Keep going for a longer streak!'}</p>
              </article>
              <article>
                <span className="ins-ic green"><Eye size={16} /></span>
                <p>{insights[2] || 'Eye-rest reminders help reduce strain.'}</p>
              </article>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}