import { useEffect, useState } from 'react';
import WelcomeScreen from './screens/WelcomeScreen';
import PrivacyScreen from './screens/PrivacyScreen';
import SetupScreen, { type SetupData } from './screens/SetupScreen';

import LockScreen from './screens/LockScreen';
import HomeScreen from './screens/HomeScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';
import RemindersScreen from './screens/RemindersScreen';
import ChatScreen from './screens/ChatScreen';
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import NudgePopup from './screens/NudgePopup';
import NotificationsScreen from './screens/NotificationsScreen';
import { api } from './lib/api';

type Screen =
  | 'welcome'
  | 'privacy'
  | 'setup'
  | 'lock'
  | 'home'
  | 'analytics'
  | 'reminders'
  | 'chat'
  | 'profile'
  | 'settings'
  | 'nudge'
  | 'notifications';

function to24h(s: string): string {
  const m = s.trim().match(/^(\d{1,2})\s*(AM|PM)$/i);
  if (!m) return s;
  let h = Number(m[1]) % 12;
  if (m[2].toUpperCase() === 'PM') h += 12;
  return String(h).padStart(2, '0') + ':00';
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [profile, setProfile] = useState<SetupData | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const preview = params.get('preview');
    if (preview === 'nudge') {
      setScreen('nudge');
      setReady(true);
      return;
    }
    if (preview === 'notifications') {
      setScreen('notifications');
      setReady(true);
      return;
    }

    const done = localStorage.getItem('nexora_onboarding_done') === 'true';
    const savedProfile = localStorage.getItem('nexora_profile');
    if (done && savedProfile) {
      try {
        const parsed: SetupData = JSON.parse(savedProfile);
        setProfile(parsed);
        setScreen(parsed.pinEnabled && parsed.pin ? 'lock' : 'home');
      } catch {
        setScreen('welcome');
      }
    }
    setReady(true);

    // Sync name from backend DB (source of truth after DB reset)
    (async () => {
      try {
        const res: any = await api.get('/api/settings');
        const s = res?.settings || res || {};
        const dbName = String(s.name || '').trim();
        if (dbName && dbName.toLowerCase() !== 'there') {
          const saved = localStorage.getItem('nexora_profile');
          const parsed = saved ? JSON.parse(saved) : {};
          parsed.name = dbName;
          localStorage.setItem('nexora_profile', JSON.stringify(parsed));
          setProfile((p) => ({ ...(p || ({} as SetupData)), ...parsed }) as SetupData);
        }
      } catch {}
    })();
  }, []);

  // Electron window controls
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('.win-controls button') as HTMLButtonElement | null;
      if (!btn) return;
      const parent = btn.parentElement as HTMLElement | null;
      if (!parent) return;
      const idx = Array.from(parent.children).indexOf(btn);
      const apiWin = (window as any).nexora;
      if (!apiWin) return;
      if (idx === 0) apiWin.minimize();
      else if (idx === 1) apiWin.maximize();
      else if (idx === 2) apiWin.close();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const handlePrivacyAgree = (data: {
    trackAppCategory: boolean;
    calendarSync: boolean;
    blinkDetection: boolean;
  }) => {
    localStorage.setItem(
      'nexora_consent',
      JSON.stringify({ ...data, agreedAt: Date.now() })
    );
    api
      .put('/api/settings', {
        consent_track_apps: data.trackAppCategory,
        consent_calendar: data.calendarSync,
        consent_blink: data.blinkDetection,
        consent_version: '1',
      })
      .catch(() => {});
    setScreen('setup');
  };

  const handleSetupFinish = (data: SetupData) => {
    setProfile(data);
    localStorage.setItem('nexora_profile', JSON.stringify(data));
    localStorage.setItem('nexora_onboarding_done', 'true');
    api
      .put('/api/settings', {
        name: data.name || 'there',
        work_start: to24h(data.workStart),
        work_end: to24h(data.workEnd),
        work_days: (data.workDays || []).join(','),
        nudge_frequency: String(data.nudgeFrequency || 'medium').toLowerCase(),
        calendar_connected: !!data.calendarConnected,
        pin_enabled: !!data.pinEnabled,
        onboarding_done: true,
      })
      .catch(() => {});
    setScreen(data.pinEnabled && data.pin ? 'lock' : 'home');
  };

  const handleLockReset = () => {
    localStorage.clear();
    setProfile(null);
    setScreen('welcome');
  };

  const handleNav = (nav: string) => {
    if (nav === 'Home') setScreen('home');
    else if (nav === 'Analytics') setScreen('analytics');
    else if (nav === 'Reminders') setScreen('reminders');
    else if (nav === 'Chat') setScreen('chat');
    else if (nav === 'Profile') setScreen('profile');
    else if (nav === 'Settings') setScreen('settings');
  };

  if (!ready) return null;

  if (screen === 'nudge') {
    return <NudgePopup onClose={() => window.close()} />;
  }

  if (screen === 'notifications') {
    return (
      <NotificationsScreen
        onClose={() => {
          window.location.href = window.location.pathname;
        }}
      />
    );
  }

  if (screen === 'privacy') {
    return (
      <PrivacyScreen
        onBack={() => setScreen('welcome')}
        onAgree={handlePrivacyAgree}
      />
    );
  }

  if (screen === 'setup') {
    return (
      <SetupScreen
        onBack={() => setScreen('privacy')}
        onFinish={handleSetupFinish}
      />
    );
  }

  if (screen === 'lock') {
    return (
      <LockScreen
        expectedPin={profile?.pin}
        onUnlock={() => setScreen('home')}
        onReset={handleLockReset}
      />
    );
  }

  if (screen === 'analytics') return <AnalyticsScreen onNavigate={handleNav} />;
  if (screen === 'reminders') return <RemindersScreen onNavigate={handleNav} />;
  if (screen === 'chat') return <ChatScreen onNavigate={handleNav} />;

  if (screen === 'profile') {
    return <ProfileScreen userName={profile?.name} onNavigate={handleNav} />;
  }

  if (screen === 'settings') {
    return <SettingsScreen onNavigate={handleNav} />;
  }

  if (screen === 'home') {
    return <HomeScreen userName={profile?.name} onNavigate={handleNav} />;
  }

  return <WelcomeScreen onGetStarted={() => setScreen('privacy')} />;
}