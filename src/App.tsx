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

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [profile, setProfile] = useState<SetupData | null>(null);
  const [ready, setReady] = useState(false);

  // Preview routes + onboarding check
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
  }, []);

  // Electron window controls (frameless window ke liye)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('.win-controls button') as HTMLButtonElement | null;
      if (!btn) return;
      const parent = btn.parentElement as HTMLElement | null;
      if (!parent) return;
      const idx = Array.from(parent.children).indexOf(btn);
      const api = (window as any).nexora;
      if (!api) return;
      if (idx === 0) api.minimize();
      else if (idx === 1) api.maximize();
      else if (idx === 2) api.close();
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
    setScreen('setup');
  };

  const handleSetupFinish = (data: SetupData) => {
    setProfile(data);
    localStorage.setItem('nexora_profile', JSON.stringify(data));
    localStorage.setItem('nexora_onboarding_done', 'true');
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