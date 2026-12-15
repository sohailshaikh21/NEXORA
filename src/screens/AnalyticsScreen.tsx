import {
  Search, Bell, ChevronDown, Home, ChartNoAxesColumn, BellRing, MessageCircle,
  UserRound, Settings, ShieldCheck, Moon, Download, Clock3, Coffee, Target,
  ChartLine, PieChart, CalendarDays, Sparkles, Eye, Trophy, Minus, Square, X,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, LabelList, ReferenceLine, PieChart as RePieChart, Pie,
} from 'recharts';
import './analytics.css';

const trend = [
  { day: 'Mon', hours: 5.2 }, { day: 'Tue', hours: 4.7 }, { day: 'Wed', hours: 5.8 },
  { day: 'Thu', hours: 5.1 }, { day: 'Fri', hours: 6.2 }, { day: 'Sat', hours: 4.8 },
  { day: 'Sun', hours: 5.2 },
];

const adherence = [82, 75, 78, 80, 76, 73, 79].map((v, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  value: v,
}));

const heat = [
  [1, 1, 2, 3, 2, 2, 1, 1, 1, 1],
  [1, 1, 2, 3, 3, 2, 1, 1, 1, 1],
  [1, 2, 2, 3, 3, 2, 1, 1, 1, 0],
  [1, 1, 2, 2, 3, 2, 1, 1, 0, 0],
  [0, 1, 2, 3, 2, 1, 1, 0, 0, 0],
  [0, 0, 1, 2, 1, 1, 0, 0, 0, 0],
  [0, 0, 1, 1, 1, 0, 0, 0, 0, 0],
];

const splitData = [
  { name: 'Focus', value: 62, dur: '23h 45m', color: '#7B57F0' },
  { name: 'Meeting', value: 23, dur: '8h 50m', color: '#3B82F6' },
  { name: 'Idle', value: 15, dur: '5h 45m', color: '#A9A5C0' },
];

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
  return (
    <svg viewBox="0 0 80 80" className="avatar" aria-label="Profile">
      <defs>
        <clipPath id="avclip-an"><circle cx="40" cy="40" r="39" /></clipPath>
        <linearGradient id="skin-an" x2="0" y2="1">
          <stop stopColor="#f6c7a9" /><stop offset="1" stopColor="#d98f70" />
        </linearGradient>
      </defs>
      <g clipPath="url(#avclip-an)">
        <rect width="80" height="80" fill="#e6d9f4" />
        <path d="M10 80Q10 52 40 50Q70 52 70 80" fill="#29375c" />
        <path d="M18 31Q14 3 41 5Q68 7 63 39L59 55H21Z" fill="#2b1c21" />
        <ellipse cx="40" cy="35" rx="19" ry="24" fill="url(#skin-an)" />
        <path d="M21 32Q21 7 43 9Q61 10 61 31Q49 22 37 23Q29 29 21 32" fill="#2b1c21" />
        <path d="M31 37h5m9 0h5" stroke="#3a2530" strokeWidth="2" strokeLinecap="round" />
        <path d="M36 48q4 4 9 0" fill="none" stroke="#a64f53" strokeWidth="2" strokeLinecap="round" />
        <path d="M28 60l12 12 12-12" fill="#f5f1f8" />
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

interface AnalyticsProps { onNavigate?: (screen: string) => void; }

export default function AnalyticsScreen({ onNavigate }: AnalyticsProps) {
  const items = [
    [Home, 'Home'], [ChartNoAxesColumn, 'Analytics'], [BellRing, 'Reminders'],
    [MessageCircle, 'Chat'], [UserRound, 'Profile'], [Settings, 'Settings'],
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
          {items.map(([I, n]) => (
            <div
              key={n}
              className={'navitem ' + (n === 'Analytics' ? 'active' : '')}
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
        <div className="dark">
          <Moon size={18} color="#ffe26a" fill="#ffe26a" />
          <span>Dark Mode</span>
          <i />
        </div>
      </aside>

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

        <div className="an-header-row">
          <div className="heading">
            <h1>Analytics</h1>
            <p>Understand your work and wellness patterns</p>
          </div>
          <div className="controls-wrap">
            <div className="controls">
              <button type="button">Day</button>
              <button type="button" className="week">Week</button>
              <button type="button">Month</button>
            </div>
            <span className="ctrl-divider" />
            <button type="button" className="export">
              <Download size={16} /> Export
            </button>
          </div>
        </div>

        <div className="metrics">
          <section className="metric glass">
            <div className="metric-icon violet"><Clock3 size={26} /></div>
            <div className="metric-text">
              <span>Avg Screen Time / Day</span>
              <strong>5h 20m <small>↓ 12%</small></strong>
            </div>
            <SparkArea id="sp1" color="#8146e9" data={[20, 18, 24, 21, 30, 26, 34, 32, 42]} />
          </section>

          <section className="metric glass">
            <div className="metric-icon mint"><Coffee size={26} /></div>
            <div className="metric-text">
              <span>Break Adherence</span>
              <strong>78% <small>↑ 8%</small></strong>
            </div>
            <SparkArea id="sp2" color="#22b886" data={[18, 22, 20, 28, 25, 34, 30, 39, 44]} />
          </section>

          <section className="metric glass">
            <div className="metric-icon violet"><Target size={26} /></div>
            <div className="metric-text">
              <span>Avg Focus Session</span>
              <strong>52 min</strong>
            </div>
            <SparkArea id="sp3" color="#8146e9" data={[16, 20, 23, 21, 29, 26, 35, 32, 40]} />
          </section>

          <section className="metric glass">
            <div className="metric-icon blue"><BellRing size={26} /></div>
            <div className="metric-text">
              <span>Nudges Accepted</span>
              <strong>64%</strong>
            </div>
            <SparkArea id="sp4" color="#6d4ae8" data={[15, 22, 19, 27, 24, 33, 29, 37, 42]} />
          </section>
        </div>

        <div className="rowtop">
          <section className="panel trend glass">
            <header>
              <div><ChartLine size={21} color="#7431df" /><b>Screen Time Trend</b></div>
              <button type="button">This Week ⌄</button>
            </header>
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 14, right: 12, left: 6, bottom: 2 }}>
                  <defs>
                    <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8c4ce9" stopOpacity={0.38} />
                      <stop offset="100%" stopColor="#8c4ce9" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#d7cbed" vertical strokeDasharray="3 3" />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: '#11105b', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#b8a9d5' }}
                  />
                  <YAxis
                    domain={[0, 8]}
                    ticks={[0, 2, 4, 6, 8]}
                    tickFormatter={(v) => v + 'h'}
                    tick={{ fill: '#11105b', fontSize: 11 }}
                    axisLine={false}
                    label={{
                      value: 'Screen Time (hours)',
                      angle: -90,
                      position: 'insideLeft',
                      offset: 4,
                      style: { fontSize: 11, fontWeight: 700, fill: '#11105b' },
                    }}
                  />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#7134dc"
                    strokeWidth={2.8}
                    fill="url(#trendFill)"
                    dot={{ r: 4.5, fill: '#fff', stroke: '#7134dc', strokeWidth: 2.6 }}
                    activeDot={{ r: 5.5, fill: '#fff', stroke: '#7134dc', strokeWidth: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="fri-tip">Fri: 6.2 h</div>
          </section>

          <section className="panel split glass">
            <header>
              <div><PieChart size={21} color="#7431df" /><b>Time Split</b></div>
            </header>
            <div className="splitbody">
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={splitData}
                      dataKey="value"
                      innerRadius="56%"
                      outerRadius="92%"
                      paddingAngle={1.5}
                      stroke="none"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {splitData.map((s, i) => <Cell key={i} fill={s.color} />)}
                    </Pie>
                  </RePieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>38h 20m</strong>
                  <span>Total Time<br />(This Week)</span>
                </div>
              </div>
              <div className="legend">
                {splitData.map((s) => (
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
              <div><ChartNoAxesColumn size={19} color="#7431df" /><b>Break Adherence by Day</b></div>
            </header>
            <div className="barwrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adherence} margin={{ top: 20, right: 8, left: 2, bottom: 0 }}>
                  <CartesianGrid stroke="#d9cfee" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#11105b', fontSize: 11, fontWeight: 600 }} />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 20, 40, 60, 80, 100]}
                    tickFormatter={(v) => v + '%'}
                    tick={{ fill: '#11105b', fontSize: 10.5 }}
                    label={{
                      value: 'Adherence (%)',
                      angle: -90,
                      position: 'insideLeft',
                      offset: 4,
                      style: { fontSize: 10.5, fontWeight: 700, fill: '#11105b' },
                    }}
                  />
                  <ReferenceLine y={80} stroke="#22A06B" strokeDasharray="4 4" strokeWidth={1.5} />
                  <Bar dataKey="value" fill="#8745e8" radius={[5, 5, 0, 0]} barSize={24}>
                    <LabelList
                      dataKey="value"
                      position="top"
                      formatter={(v: any) => `${v}%`}
                      style={{ fontSize: 10.5, fontWeight: 700, fill: '#11105b' }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="target">Target: 80%</div>
            </div>
          </section>

          <section className="panel heatmap glass">
            <header>
              <div><CalendarDays size={19} color="#7431df" /><b>Best Productive Hours</b></div>
            </header>
            <div className="heat-wrap">
              <span className="heat-ylabel">Day</span>
              <div className="heat-main">
                <div className="heatbody">
                  <div className="daylabels">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}
                  </div>
                  <div className="heatgrid">
                    {heat.flatMap((row, r) =>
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
              <div><Sparkles size={19} color="#7431df" /><b>Weekly Insights</b></div>
            </header>
            <div className="insights-list">
              <article>
                <span className="ins-ic purple"><Clock3 size={19} strokeWidth={2.3} /></span>
                <p>You accept more nudges between 11 AM and 1 PM.</p>
              </article>
              <article>
                <span className="ins-ic yellow"><Trophy size={19} strokeWidth={2.3} /></span>
                <p>Longest focus streak: 2h 40m on Wednesday.</p>
              </article>
              <article>
                <span className="ins-ic green"><Eye size={20} strokeWidth={2.3} /></span>
                <p>Eye-rest reminders are snoozed most after 4 PM.</p>
              </article>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}