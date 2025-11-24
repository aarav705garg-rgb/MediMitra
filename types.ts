
export enum AppView {
  MEDICINE_GUIDE = 'MEDICINE_GUIDE',
  HEALTH_BOT = 'HEALTH_BOT', // Replaces SMART_PRESCRIPTION for broader scope
  DIET_PLAN = 'DIET_PLAN',
  REMINDERS = 'REMINDERS',
  HEALTH_TRACKER = 'HEALTH_TRACKER',
  SCANNER = 'SCANNER',
  PROFILE = 'PROFILE',
  ABOUT = 'ABOUT',
}

export interface MedicineInfo {
  name: string;
  uses: string[];
  dosage: string;
  sideEffects: string[];
  precautions: string;
  alternatives: string[];
}

export interface Reminder {
  id: string;
  medicineName: string;
  dosage: string;
  time: string; // HH:mm
  taken: boolean;
  frequency: string; // e.g., "Daily", "Twice Daily"
  purpose?: string; // e.g., "Fever", "Diabetes"
}

export interface HealthMetric {
  id: string;
  date: string;
  type: 'BP' | 'Sugar' | 'HeartRate' | 'Weight';
  value: number;
  unit: string;
  systolic?: number; // Special case for BP
  diastolic?: number; // Special case for BP
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  bloodGroup: string;
  allergies: string;
  language: string;
  points: number; // Gamification
  conditions?: string[]; // e.g., Diabetes, BP
  weightGoal?: string; // e.g., Lose weight, Gain muscle
}

export interface DietPlan {
  breakfast: string[];
  lunch: string[];
  dinner: string[];
  snacks: string[];
  dos: string[];
  donts: string[];
  hydrationTip: string;
}

export const SUPPORTED_LANGUAGES = [
  "English", "Hindi", "Bengali", "Telugu", "Marathi", "Tamil", "Urdu", "Gujarati",
  "Kannada", "Malayalam", "Odia", "Punjabi", "Assamese", "Maithili", "Santali",
  "Kashmiri", "Nepali", "Konkani", "Sindhi", "Dogri", "Manipuri", "Bodo", "Sanskrit"
];
