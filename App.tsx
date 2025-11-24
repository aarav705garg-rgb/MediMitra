
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import MedicineGuide from './components/MedicineGuide';
import HealthChatbot from './components/HealthChatbot';
import DietAdvisor from './components/DietAdvisor';
import Reminders from './components/Reminders';
import HealthTracker from './components/HealthTracker';
import PrescriptionScanner from './components/PrescriptionScanner';
import UserProfile from './components/UserProfile';
import About from './components/About';
import { AppView, Reminder, HealthMetric, UserProfile as UserProfileType } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.MEDICINE_GUIDE);
  
  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('medimitra_theme');
      // If a preference is saved, respect it (whether light or dark)
      if (saved) return saved === 'dark';
      // Otherwise, default to Light Mode
      return false;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('medimitra_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('medimitra_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  // Persist reminders and metrics in LocalStorage
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('medimitra_reminders');
    return saved ? JSON.parse(saved) : [
        { id: '1', medicineName: 'Vitamin D3', dosage: '1000IU', time: '08:00', frequency: 'Daily', taken: true },
        { id: '2', medicineName: 'Metformin', dosage: '500mg', time: '13:00', frequency: 'Daily', taken: false }
    ];
  });

  const [metrics, setMetrics] = useState<HealthMetric[]>(() => {
      const saved = localStorage.getItem('medimitra_metrics');
      return saved ? JSON.parse(saved) : [
        { id: '1', date: 'Oct 20', type: 'BP', value: 0, systolic: 118, diastolic: 78, unit: 'mmHg' },
        { id: '2', date: 'Oct 21', type: 'BP', value: 0, systolic: 122, diastolic: 80, unit: 'mmHg' },
        { id: '3', date: 'Oct 22', type: 'BP', value: 0, systolic: 119, diastolic: 76, unit: 'mmHg' },
        { id: '4', date: 'Oct 20', type: 'Sugar', value: 98, unit: 'mg/dL' },
        { id: '5', date: 'Oct 22', type: 'Sugar', value: 105, unit: 'mg/dL' },
      ];
  });

  const [userProfile, setUserProfile] = useState<UserProfileType>(() => {
    const saved = localStorage.getItem('medimitra_profile');
    return saved ? JSON.parse(saved) : {
      name: '',
      age: '',
      gender: '',
      bloodGroup: '',
      allergies: '',
      language: 'English',
      points: 100, // Starting points
      conditions: []
    };
  });

  useEffect(() => {
    localStorage.setItem('medimitra_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('medimitra_metrics', JSON.stringify(metrics));
  }, [metrics]);

  useEffect(() => {
    localStorage.setItem('medimitra_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  const handleUpdatePoints = (amount: number) => {
    setUserProfile(prev => ({
      ...prev,
      points: (prev.points || 0) + amount
    }));
  };

  const handleAddRemindersFromScan = (newReminders: Reminder[]) => {
    setReminders(prev => [...prev, ...newReminders]);
    setCurrentView(AppView.REMINDERS);
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.MEDICINE_GUIDE:
        return <MedicineGuide language={userProfile.language} />;
      case AppView.HEALTH_BOT:
        return <HealthChatbot userProfile={userProfile} />;
      case AppView.DIET_PLAN:
        return <DietAdvisor userProfile={userProfile} onUpdatePoints={handleUpdatePoints} />;
      case AppView.REMINDERS:
        return <Reminders reminders={reminders} setReminders={setReminders} onUpdatePoints={handleUpdatePoints} />;
      case AppView.HEALTH_TRACKER:
        return <HealthTracker metrics={metrics} setMetrics={setMetrics} />;
      case AppView.SCANNER:
        return <PrescriptionScanner onAddReminders={handleAddRemindersFromScan} language={userProfile.language} onUpdatePoints={handleUpdatePoints} />;
      case AppView.PROFILE:
        return <UserProfile profile={userProfile} onSave={setUserProfile} />;
      case AppView.ABOUT:
        return <About />;
      default:
        return <MedicineGuide language={userProfile.language} />;
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      onNavigate={setCurrentView}
      isDarkMode={isDarkMode}
      toggleDarkMode={toggleDarkMode}
      userPoints={userProfile.points || 0}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
