import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Scale, Heart, Droplets, Plus } from 'lucide-react';
import { HealthMetric } from '../types';

interface HealthTrackerProps {
  metrics: HealthMetric[];
  setMetrics: React.Dispatch<React.SetStateAction<HealthMetric[]>>;
}

const HealthTracker: React.FC<HealthTrackerProps> = ({ metrics, setMetrics }) => {
  const [activeTab, setActiveTab] = useState<'BP' | 'Sugar' | 'Weight'>('BP');
  const [showAdd, setShowAdd] = useState(false);
  const [newEntry, setNewEntry] = useState({ systolic: '', diastolic: '', value: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    const entry: HealthMetric = {
      id: Date.now().toString(),
      date,
      type: activeTab as any,
      value: activeTab !== 'BP' ? parseFloat(newEntry.value) : 0,
      unit: activeTab === 'Weight' ? 'kg' : activeTab === 'Sugar' ? 'mg/dL' : 'mmHg',
      systolic: activeTab === 'BP' ? parseFloat(newEntry.systolic) : undefined,
      diastolic: activeTab === 'BP' ? parseFloat(newEntry.diastolic) : undefined,
    };

    setMetrics(prev => [...prev, entry]);
    setShowAdd(false);
    setNewEntry({ systolic: '', diastolic: '', value: '' });
  };

  const filteredData = metrics.filter(m => m.type === activeTab);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const unit = activeTab === 'BP' ? 'mmHg' : activeTab === 'Weight' ? 'kg' : 'mg/dL';
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 text-sm z-50">
          <p className="text-slate-400 dark:text-slate-500 text-xs font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center space-x-2 py-0.5">
              <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-600 dark:text-slate-300 font-medium">{entry.name}:</span>
              <span className="text-slate-900 dark:text-white font-bold">
                {entry.value}
                <span className="text-xs text-slate-400 ml-1 font-normal">
                  {unit}
                </span>
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    if (filteredData.length === 0) return (
        <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 text-sm bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            <Activity className="w-8 h-8 mb-2 opacity-50" />
            <span>No data recorded yet</span>
        </div>
    );

    if (activeTab === 'BP') {
      return (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} strokeOpacity={0.5} />
              <XAxis 
                dataKey="date" 
                tick={{fontSize: 10, fill: '#94a3b8'}} 
                axisLine={false} 
                tickLine={false} 
                dy={10}
              />
              <YAxis hide domain={['dataMin - 20', 'dataMax + 20']} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }} />
              <Line 
                type="monotone" 
                dataKey="systolic" 
                stroke="#ef4444" 
                strokeWidth={3} 
                dot={{r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff'}} 
                activeDot={{r: 6, strokeWidth: 0}}
                name="Systolic" 
                animationDuration={1000}
              />
              <Line 
                type="monotone" 
                dataKey="diastolic" 
                stroke="#3b82f6" 
                strokeWidth={3} 
                dot={{r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff'}} 
                activeDot={{r: 6, strokeWidth: 0}}
                name="Diastolic" 
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      );
    }

    // Dynamic color based on metric type (Teal for Sugar, Orange for Weight)
    const color = activeTab === 'Sugar' ? '#0d9488' : '#f97316';
    const gradientId = "color" + activeTab;
    const fillUrl = "url(#" + gradientId + ")";

    return (
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} strokeOpacity={0.5} />
            <XAxis 
                dataKey="date" 
                tick={{fontSize: 10, fill: '#94a3b8'}} 
                axisLine={false} 
                tickLine={false} 
                dy={10}
            />
            <YAxis hide domain={['dataMin - 10', 'dataMax + 10']} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }} />
            <Area 
                type="monotone" 
                dataKey="value" 
                stroke={color} 
                strokeWidth={3} 
                fillOpacity={1} 
                fill={fillUrl} 
                name={activeTab === 'Sugar' ? 'Blood Sugar' : 'Weight'}
                animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  };

  // Fixed: use concatenation to avoid potential template literal syntax errors
  const placeholderText = 'Value in ' + (activeTab === 'Weight' ? 'kg' : 'mg/dL');

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Health Tracker</h2>
      
      {/* Metric Toggles */}
      <div className="flex space-x-2 overflow-x-auto pb-2 no-scrollbar">
        <button 
           onClick={() => setActiveTab('BP')}
           className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
             activeTab === 'BP' 
               ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 ring-1 ring-red-200 dark:ring-red-800' 
               : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
           }`}
        >
            <Heart className="w-4 h-4" />
            <span>Blood Pressure</span>
        </button>
        <button 
           onClick={() => setActiveTab('Sugar')}
           className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
             activeTab === 'Sugar' 
               ? 'bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300 ring-1 ring-teal-200 dark:ring-teal-800' 
               : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
           }`}
        >
            <Droplets className="w-4 h-4" />
            <span>Blood Sugar</span>
        </button>
        <button 
           onClick={() => setActiveTab('Weight')}
           className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
             activeTab === 'Weight' 
               ? 'bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 ring-1 ring-orange-200 dark:ring-orange-800' 
               : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
           }`}
        >
            <Scale className="w-4 h-4" />
            <span>Weight</span>
        </button>
      </div>

      {/* Chart Card */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
        <div className="flex items-center justify-between mb-6">
           <div>
             <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Recent Trends</p>
             <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
               {activeTab === 'BP' ? 'Blood Pressure' : activeTab === 'Sugar' ? 'Blood Glucose' : 'Body Weight'}
             </h3>
           </div>
           <button 
             onClick={() => setShowAdd(!showAdd)}
             className="bg-slate-900 dark:bg-slate-700 text-white p-2 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors shadow-sm"
           >
             <Plus className="w-5 h-5" />
           </button>
        </div>

        {showAdd && (
           <form onSubmit={handleAdd} className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl mb-6 border border-slate-200 dark:border-slate-600 space-y-3 animate-fade-in">
             <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Add New Record</p>
             <div className="flex space-x-2">
               {activeTab === 'BP' ? (
                 <>
                    <input 
                      type="number" 
                      placeholder="Systolic (120)" 
                      value={newEntry.systolic}
                      onChange={e => setNewEntry({...newEntry, systolic: e.target.value})}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                      required
                    />
                    <span className="text-slate-400 self-center text-lg">/</span>
                    <input 
                      type="number" 
                      placeholder="Diastolic (80)" 
                      value={newEntry.diastolic}
                      onChange={e => setNewEntry({...newEntry, diastolic: e.target.value})}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                      required
                    />
                 </>
               ) : (
                  <input 
                    type="number" 
                    placeholder={placeholderText}
                    value={newEntry.value}
                    onChange={e => setNewEntry({...newEntry, value: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
               )}
             </div>
             <button type="submit" className="w-full py-2.5 bg-teal-600 dark:bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-700 dark:hover:bg-teal-600 shadow-sm">
               Record Entry
             </button>
           </form>
        )}

        {renderChart()}
      </div>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4">
         <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm transition-colors">
            <p className="text-xs text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider">Last Reading</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-200 mt-2">
                {filteredData.length > 0 ? (
                    activeTab === 'BP' 
                    ? `${filteredData[filteredData.length-1].systolic}/${filteredData[filteredData.length-1].diastolic}` 
                    : `${filteredData[filteredData.length-1].value}`
                ) : '--'}
                <span className="text-sm text-slate-400 dark:text-slate-500 font-normal ml-1">
                    {filteredData.length > 0 ? filteredData[0].unit : ''}
                </span>
            </p>
         </div>
         <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm transition-colors">
            <p className="text-xs text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider">Average</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-200 mt-2">
                {filteredData.length > 0 ? (
                    activeTab === 'BP' 
                    ? `${Math.round(filteredData.reduce((acc, c) => acc + (c.systolic||0), 0) / filteredData.length)}/${Math.round(filteredData.reduce((acc, c) => acc + (c.diastolic||0), 0) / filteredData.length)}` 
                    : `${Math.round(filteredData.reduce((acc, c) => acc + c.value, 0) / filteredData.length)}`
                ) : '--'}
                 <span className="text-sm text-slate-400 dark:text-slate-500 font-normal ml-1">
                    {filteredData.length > 0 ? filteredData[0].unit : ''}
                </span>
            </p>
         </div>
      </div>
    </div>
  );
};

export default HealthTracker;