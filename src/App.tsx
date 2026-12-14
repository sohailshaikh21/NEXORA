import { useState } from 'react';
import WelcomeScreen from './screens/WelcomeScreen';
import PrivacyScreen from './screens/PrivacyScreen';
import SetupScreen, { type SetupData } from './screens/SetupScreen';

type Screen = 'welcome' | 'privacy' | 'setup' | 'home';

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [profile, setProfile] = useState<SetupData | null>(null);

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
    setScreen('home');
  };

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

  if (screen === 'home') {
    return (
      <main className="welcome-page">
        <div className="landscape" aria-hidden="true" />
        <div className="scene-wash" aria-hidden="true" />
        <div
          className="welcome-content"
          style={{ justifyContent: 'center', gap: 16 }}
        >
          <h1
            style={{
              color: '#0b176d',
              fontSize: 36,
              fontWeight: 800,
              margin: 0,
            }}
          >
            Welcome, {profile?.name || 'there'}!
          </h1>
          <p
            style={{
              color: '#121b69',
              fontSize: 16,
              fontWeight: 600,
              margin: 0,
            }}
          >
            Onboarding complete. Home Dashboard next step me aayega.
          </p>
          <button
            className="start-button"
            type="button"
            onClick={() => setScreen('welcome')}
          >
            Back to Welcome
          </button>
        </div>
      </main>
    );
  }

  return <WelcomeScreen onGetStarted={() => setScreen('privacy')} />;
}