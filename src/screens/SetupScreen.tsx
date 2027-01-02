import { useEffect, useState } from 'react'
import {
  BellRing,
  CalendarDays,
  Check,
  Clock3,
  Info,
  LockKeyhole,
  UserRound,
} from 'lucide-react'
import './setup.css'
import { api } from '../lib/api'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const intensities = [
  { name: 'Low', detail: '1–2 nudges per day', bars: 2 },
  { name: 'Medium', detail: '3–5 nudges per day', bars: 3 },
  { name: 'High', detail: '6+ nudges per day', bars: 4 },
]

function LotusMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 76 64" className="lotus-mark">
      <path d="M38 2C28 14 28 29 38 43C48 29 48 14 38 2Z" />
      <path d="M7 24C10 41 20 52 37 53C32 37 22 27 7 24Z" />
      <path d="M69 24C66 41 56 52 39 53C44 37 54 27 69 24Z" />
      <path d="M23 14C20 30 26 44 38 53C42 37 37 24 23 14Z" />
      <path d="M53 14C56 30 50 44 38 53C34 37 39 24 53 14Z" />
      <path d="M17 48C24 58 31 62 38 62C45 62 52 58 59 48C51 52 44 54 38 54C32 54 25 52 17 48Z" />
    </svg>
  )
}

export interface SetupData {
  name: string
  workStart: string
  workEnd: string
  workDays: string[]
  nudgeFrequency: string
  calendarConnected: boolean
  pinEnabled: boolean
  pin?: string
}

interface SetupScreenProps {
  onBack?: () => void
  onFinish?: (data: SetupData) => void
}

export default function SetupScreen({ onBack, onFinish }: SetupScreenProps) {
  const [name, setName] = useState('')
  const [workStart, setWorkStart] = useState('9 AM')
  const [workEnd, setWorkEnd] = useState('6 PM')
  const [selectedDays, setSelectedDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])
  const [intensity, setIntensity] = useState('Medium')
  const [pinEnabled, setPinEnabled] = useState(false)
  const [pin, setPin] = useState('')
  const [calendarConnected, setCalendarConnected] = useState(false)
  const [complete, setComplete] = useState(false)
  const [calBusy, setCalBusy] = useState(false)
  const [calMsg, setCalMsg] = useState('')
  const [authUrl, setAuthUrl] = useState('')

  useEffect(() => {
    let alive = true
    api.get('/api/calendar/status')
      .then((r: any) => { if (alive) setCalendarConnected(!!r?.connected) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  async function handleCalendarClick() {
    if (calBusy) return;
    setCalBusy(true);
    setCalMsg('');
    const popup = window.open('', '_blank');
    try {
      if (calendarConnected) {
        popup?.close();
        await api.post('/api/calendar/disconnect');
        setCalendarConnected(false);
        setCalMsg('Calendar disconnected');
      } else {
        const res: any = await api.post('/api/calendar/connect');
        if (!res?.ok) {
          popup?.close();
          setCalMsg(res?.detail || 'Connect failed ? save Google Client ID/Secret in Settings first');
        } else {
          const url = res.auth_url;
          if (url && popup) {
            popup.location.href = url;
          } else if (url) {
            window.open(url, '_blank');
          } else {
            popup?.close();
            setCalMsg('URL terminal me print hua hai ? manually copy karein');
          }
          setCalMsg('Browser me Google login complete karein...');
          for (let i = 0; i < 30; i++) {
            await new Promise((r) => setTimeout(r, 3000));
            try {
              const st: any = await api.get('/api/calendar/status');
              if (st?.connected) { setCalendarConnected(true); setCalMsg('Calendar connected'); break; }
              if (st?.connect_status === 'error') { setCalMsg('OAuth failed ? try again'); break; }
            } catch {}
          }
        }
      }
    } catch {
      popup?.close();
      setCalMsg('Calendar request failed');
    } finally {
      setCalBusy(false);
    }
  }

  function toggleDay(day: string) {
    setSelectedDays((current) =>
      current.includes(day) ? current.filter((item) => item !== day) : [...current, day]
    )
  }

  function handleFinish() {
    setComplete(true)
  }

  function handleContinueToHome() {
    onFinish?.({
      name: name.trim(),
      workStart,
      workEnd,
      workDays: selectedDays,
      nudgeFrequency: intensity,
      calendarConnected,
      pinEnabled,
      pin: pinEnabled ? pin : undefined,
    })
  }

  return (
    <main className="setup-page">
      <div className="scenic-wash" aria-hidden="true" />
      <div className="setup-shell">
        <nav className="progress" aria-label="Setup progress">
          <div className="progress-step done">
            <span><Check size={18} strokeWidth={3} /></span>
            <b>Welcome</b>
          </div>
          <i />
          <div className="progress-step done">
            <span><Check size={18} strokeWidth={3} /></span>
            <b>Privacy</b>
          </div>
          <i />
          <div className="progress-step active">
            <span>3</span>
            <b>Setup</b>
          </div>
        </nav>

        <header className="intro">
          <LotusMark />
          <h1>Let&apos;s personalise NEXORA</h1>
          <p>Takes about a minute. You can change everything later in Settings.</p>
        </header>

        {complete ? (
          <section className="completion" aria-live="polite">
            <div className="completion-check"><Check size={28} /></div>
            <h2>You&apos;re all set{name ? `, ${name}` : ''}.</h2>
            <p>Your NEXORA routine is ready. You can change these preferences any time in Settings.</p>
            <button className="primary-button" onClick={handleContinueToHome}>
              Continue to Home
            </button>
          </section>
        ) : (
          <section className="settings-panel" aria-label="Personalise NEXORA settings">
            <div className="panel-top">
              <div className="name-block">
                <h2>
                  <UserRound className="section-icon filled-icon" size={27} />
                  Your name
                </h2>
                <label className="sr-only" htmlFor="display-name">What should we call you?</label>
                <input
                  id="display-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="What should we call you?"
                  autoComplete="given-name"
                />
              </div>

              <div className="hours-block">
                <h2>
                  <Clock3 className="section-icon" size={27} />
                  Your usual work hours
                </h2>
                <div className="time-row">
                  <label className="sr-only" htmlFor="start-time">Work start time</label>
                  <select
                    id="start-time"
                    value={workStart}
                    onChange={(e) => setWorkStart(e.target.value)}
                  >
                    {['7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM'].map((time) => (
                      <option key={time}>{time}</option>
                    ))}
                  </select>
                  <span className="time-dash">–</span>
                  <label className="sr-only" htmlFor="end-time">Work end time</label>
                  <select
                    id="end-time"
                    value={workEnd}
                    onChange={(e) => setWorkEnd(e.target.value)}
                  >
                    {['3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM'].map((time) => (
                      <option key={time}>{time}</option>
                    ))}
                  </select>
                </div>
                <div className="day-list" aria-label="Work days">
                  {days.map((day) => (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={selectedDays.includes(day)}
                      className={selectedDays.includes(day) ? 'day-chip selected' : 'day-chip'}
                      onClick={() => toggleDay(day)}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="panel-bottom">
              <div className="nudge-block">
                <h2>
                  <BellRing className="section-icon" size={26} fill="currentColor" />
                  How often should we nudge you?
                </h2>
                <div className="intensity-list" role="group" aria-label="Nudge frequency">
                  {intensities.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      aria-pressed={intensity === item.name}
                      className={intensity === item.name ? 'intensity-card chosen' : 'intensity-card'}
                      onClick={() => setIntensity(item.name)}
                    >
                      <span className="bars" aria-hidden="true">
                        {Array.from({ length: item.bars }, (_, index) => <i key={index} />)}
                      </span>
                      <strong>{item.name}</strong>
                      <small>{item.detail}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="connect-block">
                <h2>
                  <CalendarDays className="section-icon" size={25} fill="currentColor" />
                  Connect Google Calendar <span>(optional)</span>
                </h2>
                <button
                  type="button"
                  className={calendarConnected ? 'calendar-button connected' : 'calendar-button'}
                  onClick={handleCalendarClick}
                  disabled={calBusy}
                >
                  <CalendarDays size={22} fill="currentColor" />
                  {calBusy ? 'Connecting…' : calendarConnected ? 'Calendar connected' : 'Connect Calendar'}
                </button>
                {calMsg && <p className="calendar-note">{calMsg}</p>}
                {authUrl && (
                  <a href={authUrl} target="_blank" rel="noopener noreferrer" className="calendar-note" style={{ textDecoration: 'underline', display: 'inline-block', marginTop: 4 }}>
                    Open Google Login
                  </a>
                )}
                <p className="calendar-note">
                  Used only to pause nudges during meetings.
                </p>

                <div className="pin-row">
                  <h3>
                    <LockKeyhole className="section-icon" size={23} fill="currentColor" />
                    Protect NEXORA with a PIN
                  </h3>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={pinEnabled}
                    aria-label="Protect NEXORA with a PIN"
                    className={pinEnabled ? 'switch on' : 'switch'}
                    onClick={() => setPinEnabled((enabled) => !enabled)}
                  >
                    <span />
                  </button>
                </div>

                {pinEnabled && (
                  <label className="pin-entry">
                    Create a 4-digit PIN
                    <input
                      aria-label="Create a 4-digit PIN"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={4}
                      placeholder="••••"
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    />
                  </label>
                )}
              </div>
            </div>
          </section>
        )}

        {!complete && (
          <div className="actions">
            <button className="primary-button" onClick={handleFinish}>
              Finish Setup
            </button>
            <button className="back-button" onClick={onBack}>
              Back
            </button>
          </div>
        )}

        <p className="disclaimer">
          <Info size={18} fill="currentColor" />
          <span>NEXORA offers general wellness support, not medical advice.</span>
        </p>
      </div>
    </main>
  )
}