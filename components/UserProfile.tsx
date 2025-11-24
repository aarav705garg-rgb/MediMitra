import React, { useState, useEffect } from 'react';
import { User, Save, Heart, AlertCircle, Droplet, Languages, Stethoscope, Award } from 'lucide-react';
import { UserProfile as UserProfileType, SUPPORTED_LANGUAGES } from '../types';

interface UserProfileProps {
  profile: UserProfileType;
  onSave: (profile: UserProfileType) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ profile, onSave }) => {
  const [formData, setFormData] = useState<UserProfileType>(profile);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setIsSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Profile</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Manage your health details for better AI recommendations.</p>
        <div className="inline-flex items-center space-x-1 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 px-3 py-1 rounded-full text-sm font-bold border border-yellow-200 dark:border-yellow-800">
           <Award className="w-4 h-4" />
           <span>Total Points: {formData.points || 0}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-4 animate-fade-in transition-colors">
        
        {/* Name */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center">
            <User className="w-4 h-4 mr-2 text-teal-600 dark:text-teal-400" />
            Full Name
          </label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Age */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Age</label>
            <input
              name="age"
              type="number"
              value={formData.age}
              onChange={handleChange}
              placeholder="Years"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-teal-500 outline-none"
            />
          </div>

          {/* Gender */}
          <div className="space-y-1">
             <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Gender</label>
             <select
               name="gender"
               value={formData.gender}
               onChange={handleChange}
               className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
             >
               <option value="">Select</option>
               <option value="Male">Male</option>
               <option value="Female">Female</option>
               <option value="Other">Other</option>
             </select>
          </div>
        </div>

        {/* Language Selection */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center">
            <Languages className="w-4 h-4 mr-2 text-blue-500" />
            Preferred Language
          </label>
          <select
             name="language"
             value={formData.language || 'English'}
             onChange={handleChange}
             className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
          >
             {SUPPORTED_LANGUAGES.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
             ))}
          </select>
        </div>

        {/* Blood Group */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center">
            <Droplet className="w-4 h-4 mr-2 text-red-500" />
            Blood Group
          </label>
          <select
             name="bloodGroup"
             value={formData.bloodGroup}
             onChange={handleChange}
             className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
          >
             <option value="">Select Blood Group</option>
             <option value="A+">A+</option>
             <option value="A-">A-</option>
             <option value="B+">B+</option>
             <option value="B-">B-</option>
             <option value="O+">O+</option>
             <option value="O-">O-</option>
             <option value="AB+">AB+</option>
             <option value="AB-">AB-</option>
          </select>
        </div>

        {/* Conditions */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center">
            <Stethoscope className="w-4 h-4 mr-2 text-indigo-500" />
            Health Conditions (for Diet Plan)
          </label>
          <input
            name="conditions"
            value={Array.isArray(formData.conditions) ? formData.conditions.join(', ') : formData.conditions}
            onChange={(e) => setFormData({...formData, conditions: e.target.value.split(',').map(s => s.trim())})}
            placeholder="e.g. Diabetes, Hypertension, Thyroid"
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-teal-500 outline-none"
          />
        </div>

        {/* Allergies */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center">
            <AlertCircle className="w-4 h-4 mr-2 text-orange-500" />
            Known Allergies
          </label>
          <textarea
            name="allergies"
            value={formData.allergies}
            onChange={handleChange}
            placeholder="List any medicine or food allergies..."
            rows={2}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-teal-500 outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-teal-600 dark:bg-teal-700 text-white py-3.5 rounded-xl font-medium shadow-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition-all flex items-center justify-center space-x-2 mt-4"
        >
          {isSaved ? (
             <>
               <Heart className="w-5 h-5 fill-current" />
               <span>Saved!</span>
             </>
          ) : (
             <>
               <Save className="w-5 h-5" />
               <span>Save Profile</span>
             </>
          )}
        </button>
      </form>
    </div>
  );
};

export default UserProfile;