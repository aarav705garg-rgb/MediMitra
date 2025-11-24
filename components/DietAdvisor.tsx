import React, { useState, useEffect } from 'react';
import { generateDietPlan } from '../services/geminiService';
import { UserProfile, DietPlan } from '../types';
import { Utensils, Droplets, ChevronRight, Sparkles, CheckCircle2, Award, RefreshCw } from 'lucide-react';

interface DietAdvisorProps {
  userProfile: UserProfile;
  onUpdatePoints: (points: number) => void;
}

const DietAdvisor: React.FC<DietAdvisorProps> = ({ userProfile, onUpdatePoints }) => {
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(() => {
    const saved = localStorage.getItem('medimitra_diet_plan');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [loading, setLoading] = useState(false);
  const [goal, setGoal] = useState(userProfile.weightGoal || '');
  const [waterIntake, setWaterIntake] = useState(0);
  const DAILY_WATER_GOAL = 8; // glasses

  useEffect(() => {
    // Load today's water intake
    const today = new Date().toDateString();
    const savedWater = localStorage.getItem(`medimitra_water_${today}`);
    if (savedWater) setWaterIntake(parseInt(savedWater));
  }, []);

  const addWater = () => {
    if (waterIntake < DAILY_WATER_GOAL) {
      const newVal = waterIntake + 1;
      setWaterIntake(newVal);
      const today = new Date().toDateString();
      localStorage.setItem(`medimitra_water_${today}`, newVal.toString());
      
      if (newVal === DAILY_WATER_GOAL) {
         onUpdatePoints(5); // Bonus for hitting water goal
         alert("Hydration Goal Reached! +5 Points");
      }
    }
  };

  const handleGeneratePlan = async () => {
    setLoading(true);
    try {
      const plan = await generateDietPlan(userProfile, goal);
      if (plan) {
        setDietPlan(plan);
        localStorage.setItem('medimitra_diet_plan', JSON.stringify(plan));
        onUpdatePoints(5); // Points for generating plan
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Diet & Lifestyle</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Personalized plans for Diabetes, BP, Weight & more.</p>
      </div>

      {/* Water Tracker */}
      <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-2xl border border-blue-100 dark:border-blue-800 flex items-center justify-between">
         <div>
            <h3 className="font-bold text-blue-800 dark:text-blue-300 flex items-center">
               <Droplets className="w-5 h-5 mr-2" />
               Hydration Tracker
            </h3>
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">{waterIntake} / {DAILY_WATER_GOAL} glasses</p>
         </div>
         <div className="flex items-center space-x-3">
             <div className="flex space-x-1">
                 {[...Array(DAILY_WATER_GOAL)].map((_, i) => (
                    <div key={i} className={`w-1.5 h-6 rounded-full ${i < waterIntake ? 'bg-blue-500' : 'bg-blue-200 dark:bg-blue-800'}`} />
                 ))}
             </div>
             <button 
               onClick={addWater}
               disabled={waterIntake >= DAILY_WATER_GOAL}
               className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-md disabled:opacity-50"
             >
                <CheckCircle2 className="w-5 h-5" />
             </button>
         </div>
      </div>

      {/* Generate Section */}
      {!dietPlan ? (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 text-center space-y-4">
           <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/50 rounded-full flex items-center justify-center mx-auto">
              <Utensils className="w-8 h-8 text-teal-600 dark:text-teal-400" />
           </div>
           <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">No Plan Active</h3>
           <p className="text-sm text-slate-500 dark:text-slate-400">
             Generate a customized Indian diet chart based on your profile (Age: {userProfile.age}, Conditions: {userProfile.conditions?.join(', ') || 'None'}).
           </p>
           
           <div className="text-left">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 block">Current Goal (Optional)</label>
              <input 
                 value={goal}
                 onChange={(e) => setGoal(e.target.value)}
                 placeholder="e.g. Lose 5kg, Control Sugar..."
                 className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white"
              />
           </div>

           <button 
             onClick={handleGeneratePlan}
             disabled={loading}
             className="w-full bg-teal-600 dark:bg-teal-700 text-white py-3 rounded-xl font-medium shadow-lg hover:bg-teal-700 transition-all flex items-center justify-center space-x-2"
           >
             {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
             <span>{loading ? 'Designing Plan...' : 'Generate Diet Plan (+5 pts)'}</span>
           </button>
        </div>
      ) : (
        <div className="space-y-4 animate-fade-in">
           <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Your Daily Plan</h3>
              <button onClick={() => setDietPlan(null)} className="text-xs text-teal-600 dark:text-teal-400 underline">Regenerate</button>
           </div>
           
           {/* Meals */}
           <div className="grid gap-4">
              {[
                { label: 'Breakfast', icon: '🌅', items: dietPlan.breakfast },
                { label: 'Lunch', icon: '☀️', items: dietPlan.lunch },
                { label: 'Snacks', icon: '☕', items: dietPlan.snacks },
                { label: 'Dinner', icon: '🌙', items: dietPlan.dinner }
              ].map((meal, idx) => (
                  <div key={idx} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                     <h4 className="font-bold text-teal-700 dark:text-teal-400 mb-2 flex items-center">
                        <span className="mr-2 text-xl">{meal.icon}</span> {meal.label}
                     </h4>
                     <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-300 space-y-1">
                        {meal.items.map((item, i) => <li key={i}>{item}</li>)}
                     </ul>
                  </div>
              ))}
           </div>

           {/* Tips */}
           <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-100 dark:border-amber-800/50">
               <h4 className="font-bold text-amber-800 dark:text-amber-400 mb-2">Lifestyle Tips</h4>
               <div className="grid grid-cols-2 gap-4 text-sm">
                   <div>
                      <p className="font-semibold text-green-600 dark:text-green-400 mb-1">Do's ✅</p>
                      <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                         {dietPlan.dos.map((d, i) => <li key={i}>• {d}</li>)}
                      </ul>
                   </div>
                   <div>
                      <p className="font-semibold text-red-600 dark:text-red-400 mb-1">Don'ts ❌</p>
                      <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                         {dietPlan.donts.map((d, i) => <li key={i}>• {d}</li>)}
                      </ul>
                   </div>
               </div>
               <div className="mt-3 pt-3 border-t border-amber-200 dark:border-amber-800/50 text-xs text-amber-700 dark:text-amber-300 italic">
                  💧 Tip: {dietPlan.hydrationTip}
               </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DietAdvisor;