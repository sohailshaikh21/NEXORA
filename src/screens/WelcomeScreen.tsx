import { Bell, ChartNoAxesColumnIncreasing, Info, ShieldCheck } from 'lucide-react'

const benefits = [
  {
    title: 'Smart nudges',
    description: (
      <>
        Breaks at the right moment,
        <br className="desktop-break" /> not on a fixed timer.
      </>
    ),
    Icon: Bell,
  },
  {
    title: 'Know your rhythm',
    description: (
      <>
        See your focus, meetings
        <br className="desktop-break" /> and breaks at a glance.
      </>
    ),
    Icon: ChartNoAxesColumnIncreasing,
  },
  {
    title: 'Private by design',
    description: (
      <>
        Your data stays on this device,
        <br className="desktop-break" /> encrypted.
      </>
    ),
    Icon: ShieldCheck,
  },
]

function LotusMark() {
  return (
    <svg className="lotus-mark" viewBox="0 0 80 72" fill="none" aria-hidden="true">
      <path d="M40 3C26 20 26 34 40 48C54 34 54 20 40 3Z" fill="url(#lotus-gradient)" />
      <path d="M19 20C16 39 24 50 40 53C42 38 34 26 19 20Z" fill="url(#lotus-gradient)" opacity=".88" />
      <path d="M61 20C46 26 38 38 40 53C56 50 64 39 61 20Z" fill="url(#lotus-gradient)" opacity=".88" />
      <path d="M4 35C12 52 24 59 40 55C34 41 21 34 4 35Z" fill="url(#lotus-gradient)" opacity=".78" />
      <path d="M76 35C59 34 46 41 40 55C56 59 68 52 76 35Z" fill="url(#lotus-gradient)" opacity=".78" />
      <path d="M40 39C31 49 30 59 40 69C50 59 49 49 40 39Z" fill="url(#lotus-gradient)" />
      <defs>
        <linearGradient id="lotus-gradient" x1="15" y1="8" x2="63" y2="68" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9A5BFF" />
          <stop offset="1" stopColor="#5423D4" />
        </linearGradient>
      </defs>
    </svg>
  )
}

interface WelcomeProps {
  onGetStarted?: () => void;
}

export default function WelcomeScreen({ onGetStarted }: WelcomeProps) {
  return (
    <main className="welcome-page">
      <div className="landscape" aria-hidden="true" />
      <div className="scene-wash" aria-hidden="true" />
      <div className="welcome-content">
        <nav className="stepper" aria-label="Onboarding progress">
          {['Welcome', 'Privacy', 'Setup'].map((step, index) => (
            <div className={`step ${index === 0 ? 'is-active' : ''}`} key={step}>
              <span className="step-number">{index + 1}</span>
              <span className="step-label">{step}</span>
            </div>
          ))}
        </nav>

        <header className="brand-header">
          <LotusMark />
          <h1>Welcome to NEXORA</h1>
          <p className="brand-motto">Breathe - Focus - Thrive</p>
          <p className="brand-description">Your calm companion for healthier work hours.</p>
        </header>

        <section className="benefit-card" aria-label="NEXORA benefits">
          {benefits.map(({ title, description, Icon }) => (
            <article className="benefit" key={title}>
              <div className="icon-disc">
                <Icon className="benefit-icon" strokeWidth={2.7} aria-hidden="true" />
              </div>
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </section>

        <div className="action-area">
          <button className="start-button" type="button" onClick={onGetStarted}>
            Get Started
          </button>
          <p className="duration">Takes about 2 minutes</p>
        </div>

        <footer className="disclaimer">
          <Info size={19} fill="currentColor" strokeWidth={2.5} aria-hidden="true" />
          <span>NEXORA offers general wellness support, not medical advice.</span>
        </footer>
      </div>
    </main>
  )
}