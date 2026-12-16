import { useState } from 'react';
import { Droplet, Eye, PersonStanding, Heart, X, Clock3 } from 'lucide-react';
import './nudge.css';

type NudgeKind = 'hydration' | 'eye' | 'movement' | 'mindful';

interface NudgeData {
  kind: NudgeKind;
  title: string;
  reason: string;
  time?: string;
}

const NUDGES: Record<NudgeKind, { icon: any; tone: string; label: string }> = {
  hydration: { icon: Droplet, tone: 'blue', label: 'Hydration' },
  eye: { icon: Eye, tone: 'violet', label: 'Eye Rest' },
  movement: { icon: PersonStanding, tone: 'mint', label: 'Movement' },
  mindful: { icon: Heart, tone: 'pink', label: 'Mindful Check-in' },
};

interface NudgePopupProps {
  data?: NudgeData;
  onDone?: () => void;
  onSnooze?: (minutes: number) => void;
  onDismiss?: () => void;
  onClose?: () => void;
}

export default function NudgePopup({
  data = { kind: 'hydration', title: 'Hydration', reason: "You haven't logged water in 2 hours." },
  onDone,
  onSnooze,
  onDismiss,
  onClose,
}: NudgePopupProps) {
  const [state, setState] = useState<'idle' | 'done' | 'snoozed' | 'dismissed'>('idle');
  const meta = NUDGES[data.kind];
  const Icon = meta.icon;

  if (state !== 'idle') {
    return (
      <div className="nudge-popup">
        <div className="nudge-shell finished">
          <div className="nudge-finished-ic">
            {state === 'done' && '✓'}
            {state === 'snoozed' && <Clock3 size={28} color="#7431df" />}
            {state === 'dismissed' && '×'}
          </div>
          <div className="nudge-finished-text">
            {state === 'done' && 'Great job! Nudge completed.'}
            {state === 'snoozed' && 'Snoozed for 10 minutes.'}
            {state === 'dismissed' && 'Nudge dismissed.'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="nudge-popup">
      <div className="nudge-shell">
        <div className="nudge-titlebar">
          <span className="nudge-brand"><span className="nudge-dot" /> NEXORA</span>
          <button type="button" className="nudge-close" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="nudge-body">
          <div className={'nudge-ic ' + meta.tone}>
            <Icon size={30} fill="currentColor" strokeWidth={1.8} />
          </div>
          <div className="nudge-text">
            <span className="nudge-kicker">{meta.label}</span>
            <h2>{data.title}</h2>
            <p>{data.reason}</p>
            {data.time && (
              <div className="nudge-time"><Clock3 size={13} /> {data.time}</div>
            )}
          </div>
        </div>

        <div className="nudge-actions">
          <button type="button" className="nudge-btn primary" onClick={() => { setState('done'); onDone?.(); }}>
            Done
          </button>
          <button type="button" className="nudge-btn" onClick={() => { setState('snoozed'); onSnooze?.(10); }}>
            Snooze 10 min
          </button>
          <button type="button" className="nudge-btn" onClick={() => { setState('dismissed'); onDismiss?.(); }}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}