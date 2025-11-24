
import React from 'react';
import { Pill, MessageSquare, Utensils, Bell, Activity, ScanLine, Globe, Shield, HeartPulse, Award, Smartphone } from 'lucide-react';

const About: React.FC = () => {
  const features = [
    {
      icon: Pill,
      title: "Medicine Guide",
      desc: "Instant information on medicines, dosages, side effects, and cheaper alternatives.",
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-900/20"
    },
    {
      icon: MessageSquare,
      title: "MediBot Assistant",
      desc: "24x7 AI health chatbot to answer queries about symptoms, pregnancy safety, and lab reports.",
      color: "text-teal-500",
      bg: "bg-teal-50 dark:bg-teal-900/20"
    },
    {
      icon: Utensils,
      title: "Diet & Lifestyle",
      desc: "Personalized Indian diet charts and lifestyle tips for Diabetes, BP, and weight management.",
      color: "text-green-500",
      bg: "bg-green-50 dark:bg-green-900/20"
    },
    {
      icon: Bell,
      title: "Smart Reminders",
      desc: "Never miss a dose with timely notifications and history tracking for adherence.",
      color: "text-purple-500",
      bg: "bg-purple-50 dark:bg-purple-900/20"
    },
    {
      icon: Activity,
      title: "Health Tracker",
      desc: "Visualize trends for Blood Pressure, Sugar levels, and Weight with interactive charts.",
      color: "text-red-500",
      bg: "bg-red-50 dark:bg-red-900/20"
    },
    {
      icon: ScanLine,
      title: "Prescription Scan",
      desc: "Digitize handwritten prescriptions instantly using AI vision technology.",
      color: "text-orange-500",
      bg: "bg-orange-50 dark:bg-orange-900/20"
    },
  ];

  return (
    <div className="space-y-8 pb-8 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center space-y-4 py-8">
        <div className="inline-block p-4 rounded-full bg-teal-100 dark:bg-teal-900/30 mb-2">
          <HeartPulse className="w-12 h-12 text-teal-600 dark:text-teal-400" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          MediMitra
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
          Your Intelligent AI Health Companion. Bridging the gap between medical knowledge and daily care.
        </p>
      </div>

      {/* Core Features Grid */}
      <div className="grid gap-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 px-2">Key Features</h2>
        <div className="grid grid-cols-1 gap-4">
          {features.map((feat, idx) => (
            <div key={idx} className="flex items-start p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
              <div className={`p-3 rounded-xl ${feat.bg} mr-4`}>
                <feat.icon className={`w-6 h-6 ${feat.color}`} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-1">{feat.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Highlights */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800/30 text-center space-y-2">
           <Globe className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mx-auto" />
           <h3 className="font-bold text-indigo-900 dark:text-indigo-200 text-sm">Multilingual</h3>
           <p className="text-xs text-indigo-700 dark:text-indigo-300">
             Supports 20+ Indian languages for inclusive care.
           </p>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-2xl border border-yellow-100 dark:border-yellow-800/30 text-center space-y-2">
           <Award className="w-8 h-8 text-yellow-600 dark:text-yellow-400 mx-auto" />
           <h3 className="font-bold text-yellow-900 dark:text-yellow-200 text-sm">Gamified</h3>
           <p className="text-xs text-yellow-700 dark:text-yellow-300">
             Earn points for healthy habits and adherence.
           </p>
        </div>
      </div>

      {/* Privacy & Info */}
      <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
         <div className="flex items-center space-x-3">
            <Shield className="w-5 h-5 text-slate-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Privacy First</span>
         </div>
         <p className="text-sm text-slate-500 dark:text-slate-400">
            MediMitra processes data securely. Your health profile is stored locally on your device to ensure privacy.
         </p>
         <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs text-slate-400">
            <span>Version 2.5.0 (AI Powered)</span>
            <span className="flex items-center"><Smartphone className="w-3 h-3 mr-1" /> PWA Ready</span>
         </div>
      </div>
      
      <div className="text-center pb-4">
        <p className="text-xs text-slate-300 dark:text-slate-600">
           Powered by Google Gemini 2.5 Flash
        </p>
      </div>
    </div>
  );
};

export default About;
