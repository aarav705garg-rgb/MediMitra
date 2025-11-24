
import React from 'react';
import { AppView } from '../types';
import { Pill, MessageSquare, Bell, Activity, ScanLine, HeartPulse, UserCircle, Sun, Moon, Utensils, Award, Info } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  userPoints: number;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate, isDarkMode, toggleDarkMode, userPoints }) => {
  const navItems = [
    { id: AppView.MEDICINE_GUIDE, label: 'Guide', icon: Pill },
    { id: AppView.HEALTH_BOT, label: 'MediBot', icon: MessageSquare },
    { id: AppView.DIET_PLAN, label: 'Diet', icon: Utensils },
    { id: AppView.REMINDERS, label: 'Reminders', icon: Bell },
    { id: AppView.HEALTH_TRACKER, label: 'Track', icon: Activity },
    { id: AppView.SCANNER, label: 'Scan', icon: ScanLine }, 
  ];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-900 dark:text-slate-100 font-sans">
      {/* Header */}
      <header className="bg-teal-600 dark:bg-teal-900 text-white p-4 shadow-md sticky top-0 z-10 transition-colors">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <HeartPulse className="w-6 h-6 text-teal-100" />
            <h1 className="text-xl font-bold tracking-tight">MediMitra</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Gamification Badge */}
            <div className="flex items-center space-x-1 bg-teal-700/50 dark:bg-teal-950/50 px-2 py-1 rounded-full border border-teal-500/30 mr-1">
               <Award className="w-4 h-4 text-yellow-400" />
               <span className="text-xs font-bold text-yellow-100">{userPoints} pts</span>
            </div>

            <button
              onClick={() => onNavigate(AppView.ABOUT)}
              className={`p-1.5 rounded-full transition-colors ${
                currentView === AppView.ABOUT ? 'bg-teal-800 text-white' : 'hover:bg-teal-700 dark:hover:bg-teal-800 text-teal-100'
              }`}
              aria-label="About App"
            >
              <Info className="w-5 h-5" />
            </button>

            <button
              onClick={toggleDarkMode}
              className="p-1.5 rounded-full hover:bg-teal-700 dark:hover:bg-teal-800 text-teal-100 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => onNavigate(AppView.PROFILE)}
              className={`p-1.5 rounded-full transition-colors ${
                currentView === AppView.PROFILE ? 'bg-teal-800 text-white' : 'hover:bg-teal-700 dark:hover:bg-teal-800 text-teal-100'
              }`}
              aria-label="User Profile"
            >
              <UserCircle className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24">
        <div className="max-w-md mx-auto p-4">
          {children}
        </div>
      </main>

      {/* Bottom Navigation - Scrollable for more items */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20 transition-colors">
        <div className="max-w-md mx-auto overflow-x-auto no-scrollbar">
          <div className="flex justify-between items-center min-w-full px-2 py-2">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex flex-col items-center justify-center min-w-[64px] py-1 transition-colors duration-200 ${
                    isActive 
                      ? 'text-teal-600 dark:text-teal-400' 
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  <div className={`p-1 rounded-full ${isActive ? 'bg-teal-50 dark:bg-teal-900/30' : ''}`}>
                     <Icon className={`w-6 h-6 ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
                  </div>
                  <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Layout;
