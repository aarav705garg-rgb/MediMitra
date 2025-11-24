import React, { useState } from 'react';
import { Bell, Clock, Trash2, CheckCircle2, Circle, Plus, History, Award } from 'lucide-react';
import { Reminder } from '../types';

interface RemindersProps {
  reminders: Reminder[];
  setReminders: React.Dispatch<React.SetStateAction<Reminder[]>>;
  onUpdatePoints: (points: number) => void;
}

const Reminders: React.FC<RemindersProps> = ({ reminders, setReminders, onUpdatePoints }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newReminder, setNewReminder] = useState<Partial<Reminder>>({
    medicineName: '',
    dosage: '',
    time: '09:00',
    frequency: 'Daily',
    purpose: ''
  });

  const toggleTaken = (id: string) => {
    setReminders(prev => prev.map(r => {
      if (r.id === id) {
        // If marking as taken (transition from false to true), award points
        if (!r.taken) {
            onUpdatePoints(5);
        }
        return { ...r, taken: !r.taken };
      }
      return r;
    }));
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReminder.medicineName) {
      setReminders(prev => [...prev, {
        id: Date.now().toString(),
        medicineName: newReminder.medicineName!,
        dosage: newReminder.dosage || '1 pill',
        time: newReminder.time || '09:00',
        frequency: newReminder.frequency || 'Daily',
        taken: false,
        purpose: newReminder.purpose || ''
      }]);
      setShowAdd(false);
      setNewReminder({ medicineName: '', dosage: '', time: '09:00', frequency: 'Daily', purpose: '' });
    }
  };

  // Sort reminders by time
  const sortedReminders = [...reminders].sort((a, b) => a.time.localeCompare(b.time));
  
  // Split into Active and History
  const activeReminders = sortedReminders.filter(r => !r.taken);
  const historyReminders = sortedReminders.filter(r => r.taken);

  // Calculate progress
  const completedCount = reminders.filter(r => r.taken).length;
  const totalCount = reminders.length;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const renderReminderCard = (reminder: Reminder) => (
    <div 
      key={reminder.id}
      className={`flex items-center p-4 rounded-2xl border transition-all duration-300 ${
        reminder.taken 
          ? 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800' 
          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md'
      }`}
    >
      <button 
        onClick={() => toggleTaken(reminder.id)}
        className={`flex-shrink-0 mr-4 transition-colors ${
           reminder.taken ? 'text-teal-600 dark:text-teal-500' : 'text-slate-300 hover:text-teal-500'
        }`}
      >
        {reminder.taken ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
      </button>
      
      <div className="flex-1">
        <h3 className={`font-bold text-base ${reminder.taken ? 'line-through text-slate-500 dark:text-slate-600' : 'text-slate-800 dark:text-slate-200'}`}>
          {reminder.medicineName}
        </h3>
        {reminder.purpose && (
          <p className="text-xs text-slate-400 dark:text-slate-500 italic mb-1.5">For {reminder.purpose}</p>
        )}
        <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 space-x-3">
          <span className="flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {reminder.time}
          </span>
          <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">{reminder.dosage}</span>
          {reminder.taken && (
             <span className="flex items-center bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 px-2 py-0.5 rounded text-[10px] font-medium border border-yellow-100 dark:border-yellow-800/50">
                <Award className="w-3 h-3 mr-1" />
                +5 pts
             </span>
          )}
        </div>
      </div>

      <button 
        onClick={() => deleteReminder(reminder.id)}
        className="text-slate-300 hover:text-red-400 dark:text-slate-600 dark:hover:text-red-400 p-2"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 relative pb-10">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Daily Reminders</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-teal-600 dark:bg-teal-700 text-white p-2 rounded-full shadow-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition-transform hover:scale-105 active:scale-95"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Progress Bar Card */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 animate-fade-in transition-colors">
        <div className="flex justify-between items-end mb-3">
            <div>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Today's Progress</span>
                <div className="text-3xl font-bold text-teal-600 dark:text-teal-400 mt-1">{progress}%</div>
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">
                {completedCount} <span className="text-slate-400 dark:text-slate-500 mx-1">/</span> {totalCount} taken
            </div>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden relative">
            <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-teal-400 to-teal-600 dark:from-teal-500 dark:to-teal-700 rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(20,184,166,0.3)]"
                style={{ width: `${progress}%` }}
            />
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-md border border-slate-100 dark:border-slate-700 space-y-4 animate-fade-in">
          <h3 className="font-bold text-slate-700 dark:text-slate-200">Add Reminder</h3>
          <div className="space-y-3">
            <input
              placeholder="Medicine Name"
              value={newReminder.medicineName}
              onChange={e => setNewReminder({...newReminder, medicineName: e.target.value})}
              className="w-full p-2 border rounded-lg text-sm bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white placeholder:text-slate-400"
              required
            />
            <input
              placeholder="For Condition (e.g. Fever) - Optional"
              value={newReminder.purpose}
              onChange={e => setNewReminder({...newReminder, purpose: e.target.value})}
              className="w-full p-2 border rounded-lg text-sm bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white placeholder:text-slate-400"
            />
            <div className="flex space-x-2">
              <input
                placeholder="Dosage (e.g., 500mg)"
                value={newReminder.dosage}
                onChange={e => setNewReminder({...newReminder, dosage: e.target.value})}
                className="flex-1 p-2 border rounded-lg text-sm bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white placeholder:text-slate-400"
              />
              <input
                type="time"
                value={newReminder.time}
                onChange={e => setNewReminder({...newReminder, time: e.target.value})}
                className="w-28 p-2 border rounded-lg text-sm bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white"
              />
            </div>
            <select 
               value={newReminder.frequency}
               onChange={e => setNewReminder({...newReminder, frequency: e.target.value})}
               className="w-full p-2 border rounded-lg text-sm bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white"
            >
              <option>Daily</option>
              <option>Twice Daily</option>
              <option>Weekly</option>
              <option>As Needed</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 dark:bg-teal-700 text-white text-sm rounded-lg font-medium hover:bg-teal-700 dark:hover:bg-teal-600">Save</button>
          </div>
        </form>
      )}

      {/* Main Content Area */}
      <div className="space-y-8">
        
        {/* Active Reminders Section */}
        <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center">
                Up Next
                {activeReminders.length > 0 && (
                   <span className="ml-2 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-[10px] px-2 py-0.5 rounded-full">{activeReminders.length}</span>
                )}
            </h3>

            {sortedReminders.length === 0 ? (
                <div className="text-center py-10 opacity-50">
                    <Bell className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-slate-500 dark:text-slate-400">No reminders set yet.</p>
                </div>
            ) : activeReminders.length === 0 ? (
                <div className="p-8 text-center bg-teal-50/50 dark:bg-teal-900/20 rounded-2xl border border-teal-100/50 dark:border-teal-800/30 flex flex-col items-center justify-center">
                    <div className="bg-teal-100 dark:bg-teal-900 p-3 rounded-full mb-3">
                        <CheckCircle2 className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    </div>
                    <p className="text-teal-900 dark:text-teal-200 font-semibold">All caught up!</p>
                    <p className="text-teal-600 dark:text-teal-400 text-xs mt-1">Great job sticking to your schedule.</p>
                </div>
            ) : (
                activeReminders.map(renderReminderCard)
            )}
        </div>

        {/* History Section */}
        {historyReminders.length > 0 && (
             <div className="space-y-3 animate-fade-in">
                 <div className="flex items-center space-x-3 mb-4">
                     <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700"></div>
                     <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center">
                        <History className="w-3 h-3 mr-1.5" />
                        Medication History
                     </h3>
                     <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700"></div>
                 </div>
                 <div className="opacity-80 hover:opacity-100 transition-opacity space-y-3">
                     {historyReminders.map(renderReminderCard)}
                 </div>
             </div>
        )}

      </div>
    </div>
  );
};

export default Reminders;