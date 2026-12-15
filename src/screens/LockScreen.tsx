import { useEffect, useState, useCallback } from 'react';
import { Delete, Info, LockKeyhole, ShieldAlert } from 'lucide-react';
import './lock.css';

function LotusMark() {
  return (
    <svg className="lock-lotus" viewBox="0 0 80 72" fill="none" aria-hidden="true">
      <path d="M40 3C26 20 26 34 40 48C54 34 54 20 40 3Z" fill="url(#lock-lotus-gradient)" />
      <path d="M19 20C16 39 24 50 40 53C42 38 34 26 19 20Z" fill="url(#lock-lotus-gradient)" opacity=".88" />
      <path d="M61 20C46 26 38 38 40 53C56 50 64 39 61 20Z" fill="url(#lock-lotus-gradient)" opacity=".88" />
      <path d="M4 35C12 52 24 59 40 55C34 41 21 34 4 35Z" fill="url(#lock-lotus-gradient)" opacity=".78" />
      <path d="M76 35C59 34 46 41 40 55C56 59 68 52 76 35Z" fill="url(#lock-lotus-gradient)" opacity=".78" />
      <path d="M40 39C31 49 30 59 40 69C50 59 49 49 40 39Z" fill="url(#lock-lotus-gradient)" />
      <defs>
        <linearGradient id="lock-lotus-gradient" x1="15" y1="8" x2="63" y2="68" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9A5BFF" />
          <stop offset="1" stopColor="#5423D4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'backspace'];

interface LockScreenProps {
  expectedPin?: string;
  onUnlock: () => void;
  onReset: () => void;
}

export default function LockScreen({ expectedPin, onUnlock, onReset }: LockScreenProps) {
  const correctPin = expectedPin || '1234'; // fallback agar PIN pass na ho

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockRemaining, setLockRemaining] = useState(0);
  const [showForgot, setShowForgot] = useState(false);

  const isLockedOut = lockRemaining > 0;

  // Lockout countdown
  useEffect(() => {
    if (lockRemaining <= 0) return;
    const id = setInterval(() => {
      setLockRemaining((s) => {
        if (s <= 1) {
          clearInterval(id);
          setError('');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [lockRemaining]);

  const handleDigit = useCallback(
    (digit: string) => {
      if (isLockedOut) return;
      setError('');
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;

        if (next.length === 4) {
          if (next === correctPin) {
            setTimeout(() => onUnlock(), 150);
          } else {
            setShake(true);
            setError('Incorrect PIN');
            setTimeout(() => setShake(false), 400);
            setTimeout(() => setPin(''), 350);

            setAttempts((a) => {
              const newAttempts = a + 1;
              if (newAttempts >= 5) {
                const extra = newAttempts - 5;
                const seconds = 30 * Math.pow(2, extra);
                setLockRemaining(seconds);
                setError(`Too many attempts. Try again in ${seconds}s`);
              }
              return newAttempts;
            });
          }
        }
        return next;
      });
    },
    [correctPin, isLockedOut, onUnlock]
  );

  const handleBackspace = useCallback(() => {
    if (isLockedOut) return;
    setError('');
    setPin((prev) => prev.slice(0, -1));
  }, [isLockedOut]);

  const handleKey = (key: string) => {
    if (key === 'backspace') handleBackspace();
    else if (key) handleDigit(key);
  };

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showForgot) return;
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, showForgot]);

  const handleEraseAndReset = () => {
    localStorage.clear();
    setShowForgot(false);
    onReset();
  };

  return (
    <main className="lock-screen">
      <div className="lock-veil" aria-hidden="true" />

      <section className="lock-content">
        <div className="lock-lotus-wrap">
          <LotusMark />
        </div>
        <h1>NEXORA is locked</h1>
        <p className="lock-subtitle">Enter your PIN to continue</p>

        <div className="pin-card">
          <div
            className={`pin-dots ${shake ? 'is-shaking' : ''}`}
            aria-label={`${pin.length} of 4 digits entered`}
          >
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`pin-dot ${i < pin.length ? 'filled' : ''}`}
              />
            ))}
          </div>

          {error && <p className="pin-error" role="status">{error}</p>}

          <div className="keypad">
            {KEYS.map((key, i) =>
              key === '' ? (
                <div className="key-spacer" key={`spacer-${i}`} />
              ) : (
                <button
                  className="key"
                  key={key}
                  type="button"
                  disabled={isLockedOut}
                  onClick={() => handleKey(key)}
                  aria-label={key === 'backspace' ? 'Backspace' : `Number ${key}`}
                >
                  {key === 'backspace' ? <Delete size={22} strokeWidth={2.2} /> : key}
                </button>
              )
            )}
          </div>

          <div className="lock-divider" />

          <button
            className="forgot"
            type="button"
            onClick={() => setShowForgot(true)}
          >
            Forgot PIN?
          </button>
        </div>

        <div className="lock-privacy">
          <LockKeyhole size={16} strokeWidth={2.6} />
          <span>Your data stays on this device, encrypted.</span>
        </div>

        <footer className="lock-footer">
          <Info size={14} fill="currentColor" strokeWidth={2.5} />
          <span>NEXORA offers general wellness support, not medical advice.</span>
        </footer>
      </section>

      {showForgot && (
        <div
          className="forgot-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-title"
        >
          <div className="forgot-modal">
            <div className="forgot-icon">
              <ShieldAlert size={26} color="#E5484D" />
            </div>
            <h2 id="forgot-title">Reset NEXORA?</h2>
            <p>Resetting will erase all local NEXORA data.</p>
            <div className="forgot-actions">
              <button
                type="button"
                className="forgot-cancel-btn"
                onClick={() => setShowForgot(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="forgot-erase-btn"
                onClick={handleEraseAndReset}
              >
                Erase and Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}