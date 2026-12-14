import { useState } from 'react'
import { Activity, CalendarDays, Camera, Check, CheckCheck, Info, LockKeyhole, ShieldCheck, X } from 'lucide-react'
import './privacy.css'

type ToggleProps = {
  icon: React.ReactNode
  children: React.ReactNode
  checked: boolean
  onChange: () => void
  label: string
}

function PreferenceToggle({ icon, children, checked, onChange, label }: ToggleProps) {
  return (
    <div className="preference-card">
      <span className="preference-icon" aria-hidden="true">{icon}</span>
      <span className="preference-label">{children}</span>
      <button
        type="button"
        className={`switch ${checked ? 'is-on' : ''}`}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
      ><span /></button>
    </div>
  )
}

const collected = ['Active app category', 'Active / idle time', 'Break history', 'Calendar busy/free (optional)']
const neverRecorded = ['Keystrokes', 'Screenshots', 'Screen contents', 'Camera footage (unless you opt in)']

interface PrivacyScreenProps {
  onBack?: () => void
  onAgree?: (data: {
    trackAppCategory: boolean
    calendarSync: boolean
    blinkDetection: boolean
  }) => void
}

export default function PrivacyScreen({ onBack, onAgree }: PrivacyScreenProps) {
  const [tracking, setTracking] = useState(true)
  const [calendar, setCalendar] = useState(true)
  const [blink, setBlink] = useState(false)
  const [consent, setConsent] = useState(false) // PDF rule: starts UNCHECKED
  const [continued, setContinued] = useState(false)

  const handleContinue = () => {
    if (!consent) return
    setContinued(true)
    onAgree?.({
      trackAppCategory: tracking,
      calendarSync: calendar,
      blinkDetection: blink,
    })
  }

  return (
    <main className="privacy-page">
      <div className="scene" aria-hidden="true" />
      <div className="veil" aria-hidden="true" />
      <div className="screen-content">
        <nav className="stepper" aria-label="Setup progress">
          <div className="step completed">
            <span className="step-dot"><Check size={16} strokeWidth={3} /></span>
            <span>Welcome</span>
          </div>
          <span className="step-line" />
          <div className="step current">
            <span className="step-dot">2</span>
            <span>Privacy</span>
          </div>
          <span className="step-line" />
          <div className="step">
            <span className="step-dot">3</span>
            <span>Setup</span>
          </div>
        </nav>

        <header className="brand-header">
          <div className="lotus-mark" aria-hidden="true">
            <svg viewBox="0 0 96 76" role="presentation">
              <path d="M48 4C32 20 31 39 48 61 65 39 64 20 48 4Z" />
              <path d="M13 28c2 20 13 33 34 35C43 42 31 30 13 28Z" />
              <path d="M83 28C62 30 50 42 46 63c21-2 32-15 37-35Z" />
              <path d="M2 42c7 18 20 26 39 24C30 51 17 43 2 42Z" />
              <path d="M94 42c-15 1-28 9-39 24 19 2 32-6 39-24Z" />
              <path d="M48 54c-9 8-14 13-17 19h34c-3-6-8-11-17-19Z" />
            </svg>
          </div>
          <h1>Welcome to NEXORA</h1>
          <p>Breathe - Focus - Thrive</p>
        </header>

        <section className="privacy-panel" aria-labelledby="privacy-title">
          <div className="panel-heading">
            <ShieldCheck className="shield-icon" size={38} strokeWidth={2.8} aria-hidden="true" />
            <h2 id="privacy-title">Your privacy comes first</h2>
          </div>
          <div className="privacy-columns">
            <div className="privacy-column">
              <h3>What NEXORA uses</h3>
              <ul>
                {collected.map((item) => (
                  <li key={item}>
                    <span className="status-check"><Check size={15} strokeWidth={3} /></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="privacy-column never-column">
              <h3>What NEXORA never records</h3>
              <ul>
                {neverRecorded.map((item) => (
                  <li key={item}>
                    <span className="status-x"><X size={15} strokeWidth={3} /></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="privacy-note">
            <LockKeyhole size={18} fill="currentColor" strokeWidth={2.4} aria-hidden="true" />
            <span>All data is stored on this device, encrypted. You can export or delete it anytime.</span>
          </div>
        </section>

        <section className="preferences" aria-label="Privacy preferences">
          <PreferenceToggle
            icon={<Activity size={23} strokeWidth={2.8} />}
            checked={tracking}
            onChange={() => setTracking(!tracking)}
            label="Track active app category"
          >
            Track active app category
          </PreferenceToggle>
          <PreferenceToggle
            icon={<CalendarDays size={23} strokeWidth={2.8} />}
            checked={calendar}
            onChange={() => setCalendar(!calendar)}
            label="Sync Google Calendar (meetings only)"
          >
            Sync Google Calendar (meetings only)
          </PreferenceToggle>
          <PreferenceToggle
            icon={<Camera size={23} strokeWidth={2.8} />}
            checked={blink}
            onChange={() => setBlink(!blink)}
            label="Blink-rate detection (optional, on-device)"
          >
            Blink-rate detection<br className="wide-break" /> (optional, on-device)
          </PreferenceToggle>
        </section>

        <section className="actions" aria-label="Privacy consent">
          <label className="consent-label">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span className="custom-checkbox" aria-hidden="true">
              {consent && <Check size={19} strokeWidth={3} />}
            </span>
            <span>I understand how NEXORA uses my data</span>
          </label>
          <div className="action-buttons">
            <button
              className="continue-button"
              type="button"
              disabled={!consent}
              onClick={handleContinue}
            >
              {continued ? <><CheckCheck size={18} /> Privacy saved</> : 'Agree and Continue'}
            </button>
            <button
              className="back-button"
              type="button"
              onClick={() => {
                setContinued(false)
                onBack?.()
              }}
            >
              Back
            </button>
          </div>
        </section>

        <footer className="disclaimer">
          <Info size={16} fill="currentColor" aria-hidden="true" />
          <span>NEXORA offers general wellness support, not medical advice.</span>
        </footer>
      </div>
    </main>
  )
}