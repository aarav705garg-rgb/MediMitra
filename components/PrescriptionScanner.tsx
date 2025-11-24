import React, { useState, useRef } from 'react';
import { Camera, Check, Plus, X, FileText, Trash2, HelpCircle, Award } from 'lucide-react';
import { scanPrescriptionImage } from '../services/geminiService';
import { Reminder } from '../types';

interface PrescriptionScannerProps {
  onAddReminders: (reminders: Reminder[]) => void;
  language?: string;
  onUpdatePoints: (points: number) => void;
}

const PrescriptionScanner: React.FC<PrescriptionScannerProps> = ({ onAddReminders, language = 'English', onUpdatePoints }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scannedData, setScannedData] = useState<any[] | null>(null);
  const [overallDiagnosis, setOverallDiagnosis] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setScannedData(null);
        setOverallDiagnosis('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async () => {
    if (!imagePreview) return;

    setIsAnalyzing(true);
    try {
      const base64Data = imagePreview.split(',')[1];
      const result = await scanPrescriptionImage(base64Data, language);
      const editableResult = result.map((item: any) => ({
        ...item,
        tempId: Date.now() + Math.random().toString(),
        purpose: item.purpose || '' 
      }));
      setScannedData(editableResult);
    } catch (error) {
      alert("Failed to analyze image. Please try again with a clearer photo.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateItem = (id: string, field: string, value: string) => {
    if (!scannedData) return;
    setScannedData(scannedData.map(item => 
      item.tempId === id ? { ...item, [field]: value } : item
    ));
  };

  const removeItem = (id: string) => {
    if (!scannedData) return;
    setScannedData(scannedData.filter(item => item.tempId !== id));
  };

  const addItem = () => {
    const newItem = {
      tempId: Date.now() + Math.random().toString(),
      medicineName: '',
      dosage: '',
      frequency: '',
      purpose: ''
    };
    setScannedData(prev => prev ? [...prev, newItem] : [newItem]);
  };

  const handleConfirm = () => {
    if (scannedData) {
      const validItems = scannedData.filter(item => item.medicineName.trim() !== '');
      
      const newReminders: Reminder[] = validItems.map((item: any) => ({
        id: Date.now().toString() + Math.random().toString(),
        medicineName: item.medicineName,
        dosage: item.dosage || 'As prescribed',
        time: '09:00',
        frequency: item.frequency || 'Daily',
        taken: false,
        purpose: item.purpose || overallDiagnosis || '' 
      }));
      onAddReminders(newReminders);
      onUpdatePoints(10); // Award points for successful scan
      alert("Prescription added! You earned 10 points.");
      
      setImagePreview(null);
      setScannedData(null);
      setOverallDiagnosis('');
    }
  };

  return (
    <div className="space-y-6">
       <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Prescription Scanner</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Upload a prescription to auto-extract medicines. Review and edit before saving.</p>
        <div className="inline-flex items-center space-x-1 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 px-2 py-0.5 rounded-full text-xs font-bold border border-yellow-200 dark:border-yellow-800">
           <Award className="w-3 h-3" />
           <span>Earn 10 pts</span>
        </div>
      </div>

      {!imagePreview ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center space-y-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer h-64"
        >
          <div className="bg-white dark:bg-slate-700 p-4 rounded-full shadow-sm">
            <Camera className="w-8 h-8 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="text-center">
            <p className="font-medium text-slate-700 dark:text-slate-300">Tap to take photo or upload</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Supports JPG, PNG</p>
          </div>
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className={`relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm bg-black transition-all duration-500 ${scannedData ? 'h-32' : 'h-64'}`}>
            <img src={imagePreview} alt="Preview" className="w-full h-full object-contain opacity-90" />
            <button 
              onClick={() => { setImagePreview(null); setScannedData(null); setOverallDiagnosis(''); }}
              className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!scannedData && (
             <button
                onClick={handleScan}
                disabled={isAnalyzing}
                className="w-full bg-teal-600 dark:bg-teal-700 text-white py-3.5 rounded-xl font-medium shadow-lg hover:bg-teal-700 dark:hover:bg-teal-600 disabled:opacity-70 transition-all flex items-center justify-center space-x-2"
             >
                {isAnalyzing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Analyzing with AI...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" />
                    <span>Extract Medicines</span>
                  </>
                )}
             </button>
          )}
        </div>
      )}

      {scannedData && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 space-y-4 animate-fade-in transition-colors">
          
          {/* Overall Diagnosis Field */}
          <div className="bg-teal-50 dark:bg-teal-900/30 p-3 rounded-xl border border-teal-100 dark:border-teal-800/50 space-y-1">
             <label className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase flex items-center">
               <HelpCircle className="w-3 h-3 mr-1.5" />
               Prescription For (Optional)
             </label>
             <input
                value={overallDiagnosis}
                onChange={(e) => setOverallDiagnosis(e.target.value)}
                placeholder="e.g. Viral Fever, Throat Infection"
                className="w-full bg-white dark:bg-slate-800 border border-teal-200 dark:border-teal-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-teal-500 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
             />
             <p className="text-[10px] text-teal-600/70 dark:text-teal-400/70 leading-tight">
               If you leave individual purpose fields empty below, they will use this value.
             </p>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700 mt-2">
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Review Medicines</h3>
            <button onClick={addItem} className="text-xs bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400 px-3 py-1.5 rounded-full font-medium hover:bg-teal-100 dark:hover:bg-teal-900 transition-colors flex items-center">
                <Plus className="w-3 h-3 mr-1" /> Add
            </button>
          </div>
          
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {scannedData.map((med: any) => (
              <div key={med.tempId} className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                <div className="flex-1 space-y-2">
                  <input
                    value={med.medicineName}
                    onChange={(e) => updateItem(med.tempId, 'medicineName', e.target.value)}
                    placeholder="Medicine Name"
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-1 focus:ring-teal-500 outline-none placeholder:text-slate-400"
                  />
                  <div className="flex space-x-2">
                    <input
                        value={med.dosage}
                        onChange={(e) => updateItem(med.tempId, 'dosage', e.target.value)}
                        placeholder="Dosage"
                        className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-xs text-slate-600 dark:text-slate-300 focus:ring-1 focus:ring-teal-500 outline-none placeholder:text-slate-400"
                    />
                    <input
                        value={med.frequency}
                        onChange={(e) => updateItem(med.tempId, 'frequency', e.target.value)}
                        placeholder="Freq (e.g. Daily)"
                        className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-xs text-slate-600 dark:text-slate-300 focus:ring-1 focus:ring-teal-500 outline-none placeholder:text-slate-400"
                    />
                  </div>
                  <input
                    value={med.purpose}
                    onChange={(e) => updateItem(med.tempId, 'purpose', e.target.value)}
                    placeholder="Purpose (e.g. For Fever)"
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-xs text-slate-500 dark:text-slate-400 italic focus:ring-1 focus:ring-teal-500 outline-none placeholder:text-slate-400"
                  />
                </div>
                <button 
                  onClick={() => removeItem(med.tempId)}
                  className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-1.5 mt-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {scannedData.length === 0 && (
                <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-sm border-2 border-dashed border-slate-100 dark:border-slate-700 rounded-xl">
                    No medicines listed. <br /> Tap "Add" to enter manually.
                </div>
            )}
          </div>

          <button
            onClick={handleConfirm}
            disabled={scannedData.length === 0}
            className="w-full bg-teal-600 dark:bg-teal-700 text-white py-3 rounded-xl font-medium hover:bg-teal-700 dark:hover:bg-teal-600 disabled:opacity-50 flex items-center justify-center space-x-2 shadow-lg transition-all active:scale-[0.98]"
          >
            <Check className="w-5 h-5" />
            <span>Confirm & Add to Reminders</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default PrescriptionScanner;