import { GoogleGenAI, Type, Schema } from "@google/genai";
import { MedicineInfo, UserProfile, DietPlan } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Search for detailed medicine information.
 */
export const getMedicineDetails = async (medicineName: string, language: string = 'English'): Promise<MedicineInfo | null> => {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        uses: { type: Type.ARRAY, items: { type: Type.STRING } },
        dosage: { type: Type.STRING },
        sideEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
        precautions: { type: Type.STRING },
        alternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["name", "uses", "dosage", "sideEffects", "precautions"],
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide medical information for the medicine: "${medicineName}". 
      IMPORTANT: 
      1. Use very simple, easy-to-understand language suitable for a general audience.
      2. Avoid complex medical jargon. Explain things in layman's terms. 
      3. Provide the content in ${language} language.
      4. Ensure the keys in the JSON response remain in English (e.g., "uses", "sideEffects"), but the values are translated to ${language}.
      Return valid JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as MedicineInfo;
  } catch (error) {
    console.error("Error fetching medicine details:", error);
    return null;
  }
};

/**
 * General Health Chatbot (replaces simple prescription advice)
 */
export const getHealthBotResponse = async (query: string, profile: UserProfile): Promise<string> => {
  try {
    const profileContext = `
      User Profile Context:
      Age: ${profile.age}
      Gender: ${profile.gender}
      Allergies: ${profile.allergies}
      Known Conditions: ${profile.conditions?.join(', ')}
      Language: ${profile.language}
    `;

    const prompt = `
      ${profileContext}

      You are 'MediMitra', a 24x7 intelligent health assistant.
      User Query: "${query}"

      Instructions:
      1. If the user asks about medicine timing (e.g., "before or after food"), pregnancy safety, or lab reports, provide a clear, concise answer based on general medical guidelines.
      2. If the user describes symptoms, suggest basic home remedies and OTC advice (similar to a pharmacist).
      3. Always consider the user's age, gender, and allergies provided in the context.
      4. Respond in the user's preferred language: ${profile.language}.
      5. Tone: Empathetic, professional, and friendly.
      6. CRITICAL DISCLAIMER: End with a short disclaimer in ${profile.language} that you are an AI and they should see a doctor for serious issues.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "I'm sorry, I couldn't process your request.";
  } catch (error) {
    console.error("Error getting bot response:", error);
    return "An error occurred. Please try again.";
  }
};

/**
 * Generate Personalized Diet Plan
 */
export const generateDietPlan = async (profile: UserProfile, specificGoal: string): Promise<DietPlan | null> => {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        breakfast: { type: Type.ARRAY, items: { type: Type.STRING } },
        lunch: { type: Type.ARRAY, items: { type: Type.STRING } },
        dinner: { type: Type.ARRAY, items: { type: Type.STRING } },
        snacks: { type: Type.ARRAY, items: { type: Type.STRING } },
        dos: { type: Type.ARRAY, items: { type: Type.STRING } },
        donts: { type: Type.ARRAY, items: { type: Type.STRING } },
        hydrationTip: { type: Type.STRING }
      },
      required: ["breakfast", "lunch", "dinner", "dos", "donts"],
    };

    const prompt = `
      Create a daily diet and lifestyle plan for this user:
      Age: ${profile.age}, Gender: ${profile.gender}
      Conditions: ${profile.conditions?.join(', ') || 'General Health'}
      Specific Goal: ${specificGoal || profile.weightGoal || 'Stay Healthy'}
      Language: ${profile.language}

      Output requirements:
      1. Provide specific Indian/Local food options for Breakfast, Lunch, Dinner, and Snacks.
      2. List 3-5 Do's and Don'ts relevant to their condition (e.g., for Diabetes avoid sugar, for BP avoid salt).
      3. Provide the content values in ${profile.language}.
      4. JSON keys must remain in English.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as DietPlan;
  } catch (error) {
    console.error("Error generating diet plan:", error);
    return null;
  }
};

/**
 * Scan Prescription Image
 */
export const scanPrescriptionImage = async (base64Image: string, language: string = 'English'): Promise<any[]> => {
  try {
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          medicineName: { type: Type.STRING },
          dosage: { type: Type.STRING },
          frequency: { type: Type.STRING },
          duration: { type: Type.STRING },
          purpose: { type: Type.STRING },
        },
        required: ["medicineName"],
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png", // Assuming PNG/JPEG input, API handles standard types
              data: base64Image,
            },
          },
          {
            text: `Analyze this prescription image carefully. Identify all prescribed medicines.
            For each medicine, extract:
            - Name (Keep in English/Original as written on prescription)
            - Dosage (Translate to ${language})
            - Frequency (Translate to ${language})
            - Duration (Translate to ${language}) if available.
            - Purpose (Infer the condition e.g. "Fever", "Pain" and Translate to ${language}).
            
            If handwritten, do your best to transcribe accurately.
            Return a JSON array of objects.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error scanning prescription:", error);
    throw error;
  }
};

/**
 * Smart Prescription Advice
 */
export const getSmartPrescriptionAdvice = async (symptoms: string, history: any[] = [], language: string = 'English'): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
      You are 'MediMitra', a helpful medical assistant.
      User Symptoms: "${symptoms}"
      
      Instructions:
      1. Suggest common Over-the-Counter (OTC) medicines or home remedies for these symptoms.
      2. Provide the advice in ${language}.
      3. Keep it simple and concise.
      4. Add a disclaimer that you are an AI and they should consult a doctor.
      `,
    });

    return response.text || "I cannot provide advice at this moment.";
  } catch (error) {
    console.error("Error getting smart prescription advice:", error);
    return "An error occurred. Please consult a doctor.";
  }
};