import { useEffect, useState } from 'react';
import { Droplet, Eye, PersonStanding, Heart, X, Clock3 } from 'lucide-react';
import { api } from '../lib/api';
import './nudge.css';

type NudgeKind = 'hydration' | 'eye' | 'movement' | 'mindful';

const NUDGES: Record<NudgeKind, { icon: any; tone: string; label: string }> = {
  hydration: { icon: Droplet, tone: 'blue', label: 'Hydration' },
  eye: { icon: Eye, tone: 'violet', label: 'Eye Rest' },
  movement: { icon: PersonStanding, tone: 'mint', label: 'Movement' },
  mindful: { icon: Heart, tone: 'pink', label: 'Mindful Check-in' },
};

const TYPE_MAP: Record<string, NudgeKind> = {
  eye: 'eye', hydration: 'hydration', movement: 'movement', mindful: 'mindful',
};

export default function NudgePopup({ onClose }: { onClose?: () => void }) {
  const [state, setState] = useState<'idle' | 'done' | 'snoozed' | 'dismissed'>('idle');
  const [nudge, setNudge] = useState<any>(null);
  const [kind, setKind] = useState<NudgeKind>('hydration');
  const [title, setTitle] = useState('Hydration');
  const [reason, setReason] = useState("You haven't logged water in 2 hours.");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/api/nudges/next');
        const n = res?.nudge;
        if (n) {
          setNudge(n);
          setKind(TYPE_MAP[n.type] || 'hydration');
          setTitle(n.label || 'Hydration');
          setReason(n.detail || "You haven't logged water in 2 hours.");
        }
      } catch {}
    };
    load();
  }, []);

  const meta = NUDGES[kind];
  const Icon = meta.icon;

  const respond = async (status: 'done' | 'snoozed' | 'dismissed') => {
    setState(status);
    const id = nudge?.id;
    if (!id) return;
    try {
      await api.post(`/api/nudges/${id}/respond`, {
        status,
        snooze_min: status === 'snoozed' ? 10 : 0,
      });
    } catch {}
  };

  const handleClose = async () => {
    if (state === 'idle' && nudge?.id) {
      try {
        await api.post(`/api/nudges/${nudge.id}/respond`, { status: 'dismissed', snooze_min: 0 });
      } catch {}
    }
    onClose?.();
  };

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
          <button type="button" className="nudge-close" aria-label="Close" onClick={handleClose}>
            <X size={16} />
          </button>
        </div>

        <div className="nudge-body">
          <div className={'nudge-ic ' + meta.tone}>
            <Icon size={30} fill="currentColor" strokeWidth={1.8} />
          </div>
          <div className="nudge-text">
            <span className="nudge-kicker">{meta.label}</span>
            <h2>{title}</h2>
            <p>{reason}</p>
          </div>
        </div>

        <div className="nudge-actions">
          <button type="button" className="nudge-btn primary" onClick={() => respond('done')}>Done</button>
          <button type="button" className="nudge-btn" onClick={() => respond('snoozed')}>Snooze 10 min</button>
          <button type="button" className="nudge-btn" onClick={() => respond('dismissed')}>Dismiss</button>
        </div>
      </div>
    </div>
  );
}