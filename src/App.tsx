import {useCallback, useState} from 'react';
import {HomeScreen, type AppMode} from './components/HomeScreen';
import {OfflineIndicator} from './components/OfflineIndicator';
import {RandomLettersView} from './components/RandomLettersView';
import {RandomNumbersView} from './components/RandomNumbersView';
import {SplashScreen} from './components/SplashScreen';
import {WhiteboardView} from './components/WhiteboardView';
import {soundEngine} from './utils/soundEngine';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [mode, setMode] = useState<AppMode>('home');
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playButtonClick();
    }
  }, []);

  const handleReturnHome = useCallback(() => {
    setMode('home');
  }, []);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#0B1020]">
      {showSplash ? (
        <SplashScreen onComplete={handleSplashComplete} />
      ) : (
        <HomeScreen
          onSelectMode={setMode}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      )}

      {!showSplash && mode === 'numbers' && (
        <RandomNumbersView onClose={handleReturnHome} />
      )}
      {!showSplash && mode === 'whiteboard' && (
        <WhiteboardView onClose={handleReturnHome} />
      )}
      {!showSplash && mode === 'letters' && (
        <RandomLettersView onClose={handleReturnHome} />
      )}

      <OfflineIndicator />
    </div>
  );
}
