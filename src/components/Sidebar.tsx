import React, { useState } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import {
  LayoutDashboard,
  CalendarCheck,
  Utensils,
  TrendingDown,
  Dumbbell,
  CheckSquare,
  BarChart3,
  Map,
  Award,
  Settings as SettingsIcon,
  Flame,
  Menu,
  X,
  Undo2,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { currentDay, undoStack, undoLastAction } = useChallenge();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'checkin', name: 'Daily Check-in', icon: CalendarCheck },
    { id: 'calories', name: 'Calories', icon: Utensils },
    { id: 'weight', name: 'Weight', icon: TrendingDown },
    { id: 'gym', name: 'Gym', icon: Dumbbell },
    { id: 'habits', name: 'Habits', icon: CheckSquare },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'roadmap', name: 'Roadmap', icon: Map },
    { id: 'motivation', name: 'Motivation', icon: Sparkles },
    { id: 'achievements', name: 'Achievements', icon: Award },
    { id: 'settings', name: 'Settings', icon: SettingsIcon },
  ];

  const handleNav = (tabId: string) => {
    setActiveTab(tabId);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Top Navbar Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 glass-panel border-x-0 border-t-0 fixed top-0 w-full z-40 bg-[#060913]/90">
        <div className="flex items-center space-x-2">
          <Flame className="h-6 w-6 text-cyan-500 fill-cyan-500/20" />
          <span className="font-extrabold text-lg text-slate-100 tracking-tight">51 DAYS</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-slate-400 hover:text-slate-100 focus:outline-none"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Sidebar Overlay Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#090d16]/95 md:bg-slate-950/45 border-r border-white/5 backdrop-blur-xl md:backdrop-blur-none transition-transform duration-300 transform 
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 pt-20 md:pt-0 flex flex-col justify-between`}
      >
        <div className="flex flex-col h-full justify-between py-6 px-4">
          <div className="space-y-6">
            {/* App Logo */}
            <div className="hidden md:flex items-center space-x-3 px-3 py-2">
              <div className="p-2 bg-cyan-500/10 rounded-xl border border-cyan-500/20">
                <Flame className="h-6 w-6 text-cyan-500 fill-cyan-500/20" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-wider text-slate-100">THE 51 DAYS</span>
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">FAT LOSS DASH</span>
              </div>
            </div>

            {/* Navigation links */}
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center space-x-3 px-3.5 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Widgets */}
          <div className="space-y-4 pt-6 border-t border-white/5">
            {/* Undo Action Widget */}
            {undoStack.length > 0 && (
              <button
                onClick={undoLastAction}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-300 hover:text-slate-100 rounded-xl transition-all border border-white/5"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Undo Last Action</span>
              </button>
            )}

            {/* Day Widget */}
            <div className="p-4 bg-cyan-950/20 border border-cyan-500/10 rounded-2xl flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest">Current Status</span>
                <span className="text-sm font-bold text-slate-200 mt-0.5">Day {currentDay} of 51</span>
              </div>
              <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#06b6d4]" />
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile view */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}
    </>
  );
};
