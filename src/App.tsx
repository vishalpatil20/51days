import React, { useState, useEffect } from 'react';
import { ChallengeProvider } from './context/ChallengeContext';
import { Sidebar } from './components/Sidebar';
import { QuickAdd } from './components/QuickAdd';

// Pages
import { Dashboard } from './pages/Dashboard';
import { DailyCheckIn } from './pages/DailyCheckIn';
import { CalorieTracker } from './pages/CalorieTracker';
import { WeightTracker } from './pages/WeightTracker';
import { GymTracker } from './pages/GymTracker';
import { HabitTracker } from './pages/HabitTracker';
import { Analytics } from './pages/Analytics';
import { Roadmap } from './pages/Roadmap';
import { Motivation } from './pages/Motivation';
import { Achievements } from './pages/Achievements';
import { Settings } from './pages/Settings';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Keyboard shortcuts mapping
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in inputs/textareas
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'c':
          setActiveTab('checkin');
          break;
        case 'w':
          setActiveTab('weight');
          break;
        case 'e':
          setActiveTab('calories');
          break;
        case 'g':
          setActiveTab('gym');
          break;
        case 'h':
          setActiveTab('habits');
          break;
        case 'm':
          setActiveTab('motivation');
          break;
        case 'd':
          setActiveTab('dashboard');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'checkin':
        return <DailyCheckIn />;
      case 'calories':
        return <CalorieTracker />;
      case 'weight':
        return <WeightTracker />;
      case 'gym':
        return <GymTracker />;
      case 'habits':
        return <HabitTracker />;
      case 'analytics':
        return <Analytics />;
      case 'roadmap':
        return <Roadmap />;
      case 'motivation':
        return <Motivation />;
      case 'achievements':
        return <Achievements />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#060913]">
      {/* Sidebar navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area wrapper */}
      <main className="flex-1 md:ml-64 p-6 pt-24 md:pt-8 min-h-screen flex flex-col justify-between overflow-x-hidden">
        <div className="flex-1 max-w-5xl w-full mx-auto pb-16">
          {renderActivePage()}
        </div>

        {/* Global floating actions */}
        <QuickAdd />
        
        {/* Minimal Footer */}
        <footer className="text-center text-[10px] text-slate-600 font-semibold tracking-wider uppercase pt-8 border-t border-white/5">
          The 51 Days fat-loss dashboard — Built with React & Tailwind CSS
        </footer>
      </main>
    </div>
  );
};

function App() {
  return (
    <ChallengeProvider>
      <AppContent />
    </ChallengeProvider>
  );
}

export default App;
