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
  | 'settings';

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [profile, setProfile] = useState<SetupData | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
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