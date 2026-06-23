import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import Home from './pages/Home';
import Workspace from './pages/Workspace';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import ChatBot from './components/shared/ChatBot';
import LocationGlobeModal from './components/shared/LocationGlobeModal';
import AuthModal from './components/auth/AuthModal'; 
import SplashScreen from './components/shared/SplashScreen';

export default function App() {
  const { currentView, activeTabGlow, initAuth, initRouting, checkBackendHealth, isBackendReady, minSplashDone, wallpaper, wallpaperTint, isDarkMode, isWallpaperLight } = useStore();

  // 🔥 FIX: Empty dependency array [] so it NEVER loops backend requests. 🔥
  useEffect(() => {
    initAuth(); 
    initRouting();
    checkBackendHealth();
  }, []); // <-- CHANGED THIS

  // 🔥 HIGH COMMAND: SMART THEME ENGINE 🔥
  const shouldBeDark = wallpaper ? !isWallpaperLight : isDarkMode;

  useEffect(() => {
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [shouldBeDark]);

  const renderView = () => {
    switch(currentView) {
      case 'home': return <Home />;
      case 'workspace': return <Workspace />;
      case 'profile': return <Profile />;
      case 'settings': return <Settings />;
      default: return <Home />;
    }
  };

  const showSplash = !isBackendReady || !minSplashDone;

  return (
    <div className={`relative min-h-screen w-full transition-colors duration-500 select-none font-sans overflow-x-hidden ${shouldBeDark ? 'bg-[#0a0a0a] text-white' : 'bg-gray-50 text-black'}`}>
      
      {/* Background Logic */}
      {wallpaper ? (
        <>
          <div className="fixed inset-0 z-0 bg-cover bg-center" style={{ backgroundImage: `url(${wallpaper})` }} />
          {/* Wallpaper Tint Overlay */}
          <div className={`fixed inset-0 z-0 ${wallpaperTint}`} />
        </>
      ) : (
        <div 
          className="fixed inset-0 z-0 pointer-events-none transition-colors duration-1000 ease-in-out bg-no-repeat"
          style={{ backgroundImage: `radial-gradient(circle at 50% 0%, ${activeTabGlow}, transparent 70%)` }}
        />
      )}

      {/* Main Content */}
      <div className="relative z-10 w-full h-full">
         {showSplash ? <SplashScreen /> : renderView()}
      </div>
      
      {/* Modals */}
      <ChatBot />
      <LocationGlobeModal />
      <AuthModal />
    </div>
  );
}