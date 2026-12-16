import { useState, type ReactNode } from 'react';
import { Eye, Footprints, Droplet, X, Pause, RotateCcw, Check } from 'lucide-react';
import './notifications.css';

interface NotifItem {
  id: number;
  label: string;
  title: string;
  desc: ReactNode;
  Icon: any;
  kind: 'eye' | 'move' | 'water';
}

const initial: NotifItem[] = [
  {
    id: 1,
    label: '1. Eye Rest',
    title: 'Time to rest your eyes',
    desc: (
      <>
        Look 20 feet away
        <br />
        for 20 seconds.
      </>
    ),
    Icon: Eye,
    kind: 'eye',
  },
  {
    id: 2,
    label: '2. Movement',
    title: 'Time to move',
    desc: (
      <>
        You've worked 1h 30m
        <br />
        without a break.
      </>
    ),
    Icon: Footprints,
    kind: 'move',
  },
  {
    id: 3,
    label: '3. Hydration',
    title: 'Stay hydrated',
    desc: (
      <>
        You haven't logged
        <br />
        water in 2 hours.
      </>
    ),
    Icon: Droplet,
    kind: 'water',
  },
];

function Lotus() {
  return (
    <svg viewBox="0 0 64 48" className="lotus" aria-hidden="true">
      <path d="M32 3C20 15 22 29 32 42C42 29 44 15 32 3Z" fill="#7135ed" />
      <path d="M29 41C13 40 5 31 4 17C18 17 28 25 29 41Z" fill="#8d5af7" />
      <path d="M35 41C51 40 59 31 60 17C46 17 36 25 35 41Z" fill="#8d5af7" />
      <path d="M31 43C21 35 18 27 20 18C28 24 32 32 31 43Z" fill="#a987ff" />
      <path d="M33 43C43 35 46 27 44 18C36 24 32 32 33 43Z" fill="#a987ff" />
      <path d="M32 43V14" stroke="#efe7ff" strokeWidth="2" />
    </svg>
  );
}

interface CardProps {
  item: NotifItem;
  status?: string;
  onAction: (id: number, status: string) => void;
  onClose: (id: number) => void;
}

function NotifCard({ item, status, onAction, onClose }: CardProps) {
  const Icon = item.Icon;
  return (
    <article className={'notif-card ' + item.kind}>
      <header>
        <div className="notif-brand">
          <Lotus />
          NEXORA
        </div>
        <button type="button" className="notif-close" onClick={() => onClose(item.id)} aria-label="Close notification">
          <X />
        </button>
      </header>

      <div className="notif-content">
        <div className="notif-symbol"><Icon /></div>
        <div className="notif-copy">
          <h2>{item.title}</h2>
          <p>{item.desc}</p>
        </div>
      </div>

      <div className="notif-rule" />

      <div className="notif-actions">
        <button type="button" className="notif-btn primary" onClick={() => onAction(item.id, 'Done')}>
          <Check size={15} strokeWidth={3} /> Done
        </button>
        <button type="button" className="notif-btn" onClick={() => onAction(item.id, 'Snoozed 10 min')}>
          Snooze 10 min
        </button>
        <button type="button" className="notif-btn" onClick={() => onAction(item.id, 'Dismissed')}>
          Dismiss
        </button>
      </div>

      <footer>
        <Pause size={15} fill="currentColor" />
        Paused automatically during meetings
      </footer>

      {status && <div className="notif-status">{status}</div>}
    </article>
  );
}

interface NotificationsProps {
  onClose?: () => void;
}

export default function NotificationsScreen({ onClose }: NotificationsProps) {
  const [cards, setCards] = useState<NotifItem[]>(initial);
  const [status, setStatus] = useState<Record<number, string>>({});

  const restore = () => {
    setCards(initial);
    setStatus({});
  };

  const closeCard = (id: number) => {
    setCards((prev) => prev.filter((x) => x.id !== id));
  };

  const handleAction = (id: number, value: string) => {
    setStatus((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <main className="notif-page">
      <div className="notif-backdrop" aria-hidden="true">
        <div className="notif-editor">
          <div className="notif-dots"><i /><i /><i /></div>
          <aside>
            <b>NEXORA</b>
            <p>Explorer</p>
            <p>Search</p>
            <p>Source Control</p>
            <p>Extensions</p>
          </aside>
          <section>
            {Array.from({ length: 18 }, (_, i) => (
              <div className="notif-line" key={i}>
                <span>{i + 1}</span>
                <i style={{ width: `${20 + ((i * 17) % 45)}%` }} />
              </div>
            ))}
          </section>
        </div>
      </div>
      <div className="notif-veil" aria-hidden="true" />

      <div className="notif-cards">
        {cards.map((item) => (
          <div className="notif-wrap" key={item.id}>
            <NotifCard item={item} status={status[item.id]} onAction={handleAction} onClose={closeCard} />
            <b className="notif-label">{item.label}</b>
          </div>
        ))}

        {cards.length === 0 && (
          <div className="notif-empty">
            <h2>All reminders cleared</h2>
            <button type="button" onClick={restore}>
              <RotateCcw size={16} /> Restore reminders
            </button>
          </div>
        )}
      </div>

      <button type="button" className="notif-reset" onClick={restore}>
        <RotateCcw size={15} /> Reset preview
      </button>

      {onClose && (
        <button type="button" className="notif-back" onClick={onClose}>
          Back to app
        </button>
      )}
    </main>
  );
}