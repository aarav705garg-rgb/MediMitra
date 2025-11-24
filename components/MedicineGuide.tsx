import React, { useState, useEffect, useRef } from 'react';
import { Search, AlertTriangle, Info, ShieldCheck, Layers, Sparkles, X, Book, Plus, Save, ArrowLeft, Trash2, FileText } from 'lucide-react';
import { getMedicineDetails } from '../services/geminiService';
import { MedicineInfo } from '../types';

// A list of common medicines for autocomplete suggestions
const COMMON_MEDICINES = [
  "Paracetamol", "Ibuprofen", "Aspirin", "Amoxicillin", "Metformin", 
  "Atorvastatin", "Omeprazole", "Pantoprazole", "Cetirizine", "Loratadine",
  "Azithromycin", "Ciprofloxacin", "Doxycycline", "Levothyroxine", "Losartan",
  "Amlodipine", "Lisinopril", "Albuterol", "Gabapentin", "Prednisone",
  "Tramadol", "Metoprolol", "Simvastatin", "Montelukast", "Escitalopram",
  "Sertraline", "Fluoxetine", "Alprazolam", "Clonazepam", "Furosemide",
  "Hydrochlorothiazide", "Warfarin", "Clopidogrel", "Rosuvastatin", "Esomeprazole",
  "Ranitidine", "Famotidine", "Diphenhydramine", "Dextromethorphan", "Guaifenesin",
  "Vitamin D3", "B-Complex", "Calcium Carbonate", "Ferrous Sulfate", "Magnesium Citrate",
  "Melatonin", "Zinc", "Multivitamin", "Insulin", "Glimepiride", "Diclofenac",
  "Naproxen", "Prednisolone", "Telmisartan", "Metronidazole"
];

// Utility for fuzzy matching (Levenshtein Distance)
const getLevenshteinDistance = (a: string, b: string): number => {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1) // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
};

interface MedicineGuideProps {
  language?: string;
}

const MedicineGuide: React.FC<MedicineGuideProps> = ({ language = 'English' }) => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'search' | 'library'>('search');
  
  // Search State
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MedicineInfo | null>(null);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Local Library State
  const [customMedicines, setCustomMedicines] = useState<MedicineInfo[]>(() => {
    const saved = localStorage.getItem('medimitra_custom_medicines');
    return saved ? JSON.parse(saved) : [];
  });
  const [isAdding, setIsAdding] = useState(false);
  const [viewingLocalMed, setViewingLocalMed] = useState<MedicineInfo | null>(null);
  
  // Add Medicine Form State
  const [newMedForm, setNewMedForm] = useState({
    name: '',
    uses: '',
    dosage: '',
    sideEffects: '',
    precautions: '',
    alternatives: ''
  });

  // Persist custom medicines
  useEffect(() => {
    localStorage.setItem('medimitra_custom_medicines', JSON.stringify(customMedicines));
  }, [customMedicines]);

  // --- Search Logic ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setError('');

    if (val.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const normalizedInput = val.toLowerCase();
    
    const scored = COMMON_MEDICINES.map(med => {
      const normalizedMed = med.toLowerCase();
      let score = 0;
      
      if (normalizedMed === normalizedInput) score = 100;
      else if (normalizedMed.startsWith(normalizedInput)) score = 80;
      else if (normalizedMed.includes(normalizedInput)) score = 50;
      else {
        if (normalizedInput.length > 3) {
          const dist = getLevenshteinDistance(normalizedInput, normalizedMed);
          const maxDist = normalizedInput.length > 5 ? 2 : 1;
          if (dist <= maxDist) score = 30 - dist;
        }
      }
      return { med, score };
    });

    const topMatches = scored
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.med)
      .slice(0, 5);

    setSuggestions(topMatches);
    setShowSuggestions(true);
  };

  const selectSuggestion = (med: string) => {
    setQuery(med);
    setSuggestions([]);
    setShowSuggestions(false);
    performSearch(med);
  };

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError('');
    setData(null);

    try {
      const result = await getMedicineDetails(searchQuery, language);
      if (result) {
        setData(result);
      } else {
        setError("Could not find information for this medicine.");
      }
    } catch (err) {
      setError("Failed to fetch details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    performSearch(query);
  };

  const handleBlur = () => {
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  // --- Library Logic ---
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedForm.name.trim()) return;

    const newMed: MedicineInfo = {
      name: newMedForm.name,
      uses: newMedForm.uses.split(',').map(s => s.trim()).filter(Boolean),
      dosage: newMedForm.dosage,
      sideEffects: newMedForm.sideEffects.split(',').map(s => s.trim()).filter(Boolean),
      precautions: newMedForm.precautions,
      alternatives: newMedForm.alternatives.split(',').map(s => s.trim()).filter(Boolean),
    };

    setCustomMedicines(prev => [...prev, newMed]);
    setIsAdding(false);
    setNewMedForm({ name: '', uses: '', dosage: '', sideEffects: '', precautions: '', alternatives: '' });
  };

  const handleDeleteCustom = (name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
        setCustomMedicines(prev => prev.filter(m => m.name !== name));
        if (viewingLocalMed?.name === name) setViewingLocalMed(null);
    }
  };

  // --- Render Helpers ---
  const renderMedicineDetails = (info: MedicineInfo, isCustom = false) => (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="bg-teal-600 dark:bg-teal-800 p-4 text-white flex justify-between items-start">
          <div>
             <h3 className="text-xl font-bold">{info.name}</h3>
             <p className="text-teal-100 text-sm opacity-90">{isCustom ? 'Custom Entry' : `AI Generated Guide (${language})`}</p>
          </div>
          {isCustom && (
             <button 
                onClick={() => handleDeleteCustom(info.name)}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
             >
               <Trash2 className="w-4 h-4" />
             </button>
          )}
        </div>
        
        <div className="p-5 space-y-6">
          {/* Uses */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-teal-700 dark:text-teal-400 font-semibold">
              <Layers className="w-5 h-5" />
              <span>Common Uses</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {info.uses.length > 0 ? info.uses.map((use, idx) => (
                <span key={idx} className="bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 px-3 py-1 rounded-full text-sm border border-teal-100 dark:border-teal-800/50">
                  {use}
                </span>
              )) : <span className="text-slate-400 text-sm italic">No uses listed</span>}
            </div>
          </div>

          {/* Dosage */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-400 font-semibold">
              <Info className="w-5 h-5" />
              <span>Typical Dosage</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-900/30">
              {info.dosage || 'No dosage information'}
            </p>
          </div>

          {/* Side Effects */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-orange-600 dark:text-orange-400 font-semibold">
              <AlertTriangle className="w-5 h-5" />
              <span>Side Effects</span>
            </div>
            <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 text-sm space-y-1 ml-1">
              {info.sideEffects.length > 0 ? info.sideEffects.map((effect, idx) => (
                <li key={idx}>{effect}</li>
              )) : <li className="italic text-slate-400">None listed</li>}
            </ul>
          </div>

          {/* Precautions */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-purple-700 dark:text-purple-400 font-semibold">
              <ShieldCheck className="w-5 h-5" />
              <span>Precautions</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              {info.precautions || 'No specific precautions listed'}
            </p>
          </div>
          
          {/* Alternatives */}
          {info.alternatives && info.alternatives.length > 0 && (
             <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold mb-2">Alternatives</p>
                <div className="flex flex-wrap gap-2 text-sm text-slate-600 dark:text-slate-300">
                    {info.alternatives.map((alt, i) => <span key={i} className="underline decoration-slate-300 dark:decoration-slate-600 underline-offset-2">{alt}</span>)}
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center space-x-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
         <button
            onClick={() => setActiveTab('search')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'search' 
                ? 'bg-white dark:bg-slate-700 shadow text-teal-700 dark:text-teal-300' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
         >
            <div className="flex items-center justify-center space-x-2">
                <Search className="w-4 h-4" />
                <span>AI Search</span>
            </div>
         </button>
         <button
            onClick={() => setActiveTab('library')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'library' 
                ? 'bg-white dark:bg-slate-700 shadow text-teal-700 dark:text-teal-300' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
         >
            <div className="flex items-center justify-center space-x-2">
                <Book className="w-4 h-4" />
                <span>My Medicines</span>
            </div>
         </button>
      </div>

      {/* === SEARCH TAB === */}
      {activeTab === 'search' && (
        <>
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Medicine Guide</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Search for tablets, syrups, or generics to understand their uses and effects.</p>
          </div>

          <form onSubmit={handleSearch} className="relative z-20">
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleInputChange}
                onBlur={handleBlur}
                onFocus={() => {
                  if (query.length >= 2) {
                    setSuggestions(suggestions);
                    setShowSuggestions(true);
                  }
                }}
                placeholder="e.g., Paracetamol, Amoxicillin..."
                className="w-full pl-11 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                autoComplete="off"
              />
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
              
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setSuggestions([]); setShowSuggestions(false); inputRef.current?.focus(); }}
                  className="absolute right-12 top-3 text-slate-300 hover:text-slate-500 dark:text-slate-500 dark:hover:text-slate-300 p-1 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <button 
                type="submit"
                disabled={loading || !query}
                className="absolute right-2 top-2 bg-teal-600 dark:bg-teal-700 text-white p-1.5 rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 disabled:opacity-50 transition-colors shadow-sm"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            {/* Autocomplete Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl mt-1 shadow-xl max-h-60 overflow-y-auto overflow-x-hidden animate-fade-in z-30">
                {suggestions.map((s, i) => (
                  <li 
                    key={i} 
                    onMouseDown={() => selectSuggestion(s)} 
                    className="px-4 py-3 hover:bg-teal-50 dark:hover:bg-teal-900/30 cursor-pointer text-sm text-slate-700 dark:text-slate-200 border-b border-slate-50 dark:border-slate-700/50 last:border-0 flex items-center space-x-2 transition-colors"
                  >
                    <Sparkles className="w-3 h-3 text-teal-400" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            )}
          </form>

          {loading && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-10 h-10 border-4 border-teal-200 dark:border-teal-900 border-t-teal-600 dark:border-t-teal-500 rounded-full animate-spin"></div>
              <p className="text-teal-600 dark:text-teal-400 font-medium animate-pulse">Consulting medical database...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm text-center flex items-center justify-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          {data && renderMedicineDetails(data)}
          
          {!data && !loading && !error && (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-slate-500 space-y-4 opacity-60">
               <Search className="w-16 h-16 stroke-1" />
               <p className="text-sm">Search for a medicine to see details.</p>
            </div>
          )}
        </>
      )}

      {/* === MY MEDICINES TAB === */}
      {activeTab === 'library' && (
         <div className="space-y-4">
            {isAdding ? (
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 animate-fade-in">
                   <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Add New Medicine</h3>
                        <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                            <X className="w-6 h-6" />
                        </button>
                   </div>
                   <form onSubmit={handleAddSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Medicine Name *</label>
                            <input 
                                required
                                value={newMedForm.name}
                                onChange={(e) => setNewMedForm({...newMedForm, name: e.target.value})}
                                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="e.g. Vitamin C"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Common Uses (comma separated)</label>
                            <input 
                                value={newMedForm.uses}
                                onChange={(e) => setNewMedForm({...newMedForm, uses: e.target.value})}
                                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="e.g. Immunity, Skin health"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Dosage Info</label>
                            <input 
                                value={newMedForm.dosage}
                                onChange={(e) => setNewMedForm({...newMedForm, dosage: e.target.value})}
                                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="e.g. 500mg daily after food"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Side Effects (comma separated)</label>
                            <input 
                                value={newMedForm.sideEffects}
                                onChange={(e) => setNewMedForm({...newMedForm, sideEffects: e.target.value})}
                                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="e.g. Nausea, Drowsiness"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Precautions</label>
                            <textarea 
                                rows={3}
                                value={newMedForm.precautions}
                                onChange={(e) => setNewMedForm({...newMedForm, precautions: e.target.value})}
                                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                                placeholder="e.g. Avoid alcohol while taking this medication."
                            />
                        </div>
                        <button type="submit" className="w-full bg-teal-600 dark:bg-teal-700 text-white py-3 rounded-xl font-medium hover:bg-teal-700 dark:hover:bg-teal-600 shadow-md flex items-center justify-center space-x-2">
                            <Save className="w-5 h-5" />
                            <span>Save Medicine</span>
                        </button>
                   </form>
                </div>
            ) : viewingLocalMed ? (
                <div className="space-y-4">
                   <button 
                     onClick={() => setViewingLocalMed(null)}
                     className="flex items-center text-sm text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                   >
                      <ArrowLeft className="w-4 h-4 mr-1" /> Back to list
                   </button>
                   {renderMedicineDetails(viewingLocalMed, true)}
                </div>
            ) : (
                <>
                   <div className="flex justify-between items-center mb-2">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">My Medicines</h3>
                        <button 
                           onClick={() => setIsAdding(true)}
                           className="bg-teal-600 dark:bg-teal-700 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 dark:hover:bg-teal-600 flex items-center shadow-sm"
                        >
                            <Plus className="w-4 h-4 mr-1.5" />
                            Add New
                        </button>
                   </div>
                   
                   {customMedicines.length === 0 ? (
                        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                             <div className="bg-slate-100 dark:bg-slate-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                                <FileText className="w-8 h-8 text-slate-400" />
                             </div>
                             <p className="text-slate-500 dark:text-slate-400 font-medium">No medicines saved yet.</p>
                             <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Add your own medicines to keep a record.</p>
                        </div>
                   ) : (
                       <div className="grid gap-3">
                          {customMedicines.map((med, idx) => (
                             <div 
                                key={idx} 
                                onClick={() => setViewingLocalMed(med)}
                                className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between hover:shadow-md hover:border-teal-200 dark:hover:border-teal-800 transition-all cursor-pointer group"
                             >
                                <div className="flex items-center space-x-3">
                                    <div className="bg-teal-50 dark:bg-teal-900/30 p-2 rounded-lg">
                                        <Book className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800 dark:text-slate-200">{med.name}</h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                                            {med.uses.join(', ') || 'No uses specified'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleDeleteCustom(med.name); }}
                                        className="p-2 text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                             </div>
                          ))}
                       </div>
                   )}
                </>
            )}
         </div>
      )}
    </div>
  );
};

export default MedicineGuide;