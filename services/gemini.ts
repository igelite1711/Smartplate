
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION_COACH } from "../constants";
import { ChatSource, LogEntry, UserProfile, MenuAnalysisItem, PantryItem, GeneratedRecipe, SomaticLog, Biometrics } from "../types";

const getApiKey = () => {
    try {
        return process.env.API_KEY;
    } catch (e) {
        return "";
    }
};

const ai = new GoogleGenAI({ apiKey: getApiKey() });

export interface GeminiResponse {
    text: string;
    sources: ChatSource[];
}

// --- ROBUST JSON PARSING UTILITY ---
const cleanAndParseJSON = (text: string) => {
    try {
        let cleaned = text.replace(/```json\n?/g, '').replace(/```/g, '').trim();
        const firstBracket = cleaned.search(/[\[\{]/);
        const lastBracket = cleaned.search(/[\]\}][^\]\}]*$/);
        
        if (firstBracket !== -1 && lastBracket !== -1) {
            cleaned = cleaned.substring(firstBracket, lastBracket + 1);
        }
        
        return JSON.parse(cleaned);
    } catch (e) {
        console.error("JSON Parse Failed. Raw text:", text);
        return null; 
    }
};

// 1. Context-Aware Chat
export const fetchGeminiResponse = async (
    userQuery: string, 
    context?: { 
        profile: UserProfile | null, 
        recentLogs: LogEntry[],
        somaticLogs?: SomaticLog[],
        totals?: { calories: number; protein: number; fats: number; carbs: number },
        streak?: number,
        water?: number,
        biometrics?: Biometrics
    }, 
    isGrounded: boolean = true
): Promise<GeminiResponse> => {
    try {
        const tools = isGrounded ? [{ googleSearch: {} }] : [];
        
        let contextPrompt = "";
        if (context?.profile) {
            contextPrompt += `\nUSER CONTEXT: Name: ${context.profile.name}, Goal: ${context.profile.goal}, Budget: ${context.profile.budget}.`;
        }
        if (context?.totals) {
             contextPrompt += `\nTODAY'S TOTALS: ${context.totals.calories}kcal, ${context.totals.protein}g Protein, ${context.totals.carbs}g Carbs, ${context.totals.fats}g Fats.`;
        }
        if (context?.streak !== undefined) {
             contextPrompt += `\nSTREAK: ${context.streak} days.`;
        }
        if (context?.water !== undefined) {
             contextPrompt += `\nWATER INTAKE: ${context.water} glasses.`;
        }
        if (context?.recentLogs && context.recentLogs.length > 0) {
            const logSummary = context.recentLogs.slice(0, 5).map(l => `${l.name} (${l.calories}kcal)`).join(", ");
            contextPrompt += `\nRECENT MEALS: ${logSummary}.`;
        }
        if (context?.somaticLogs && context.somaticLogs.length > 0) {
            const somaticSummary = context.somaticLogs.slice(-3).map(l => `${l.type.toUpperCase()}: ${l.value}/5`).join(", ");
            contextPrompt += `\nRECENT FEELING (SOMATIC): ${somaticSummary}.`;
        }
        if (context?.biometrics && context.biometrics.lastSync > 0) {
            contextPrompt += `\nWEARABLE DATA: Sleep Score: ${context.biometrics.sleepScore}/100, HRV: ${context.biometrics.hrv}ms, Steps: ${context.biometrics.steps}, Active Burn: ${context.biometrics.activeCalories}kcal.`;
        }

        const finalPrompt = `${contextPrompt}\n\nUSER QUESTION: ${userQuery}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: finalPrompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_COACH,
                tools: tools
            }
        });

        let text = "I'm having trouble connecting right now. Please try again in a moment.";
        let sources: ChatSource[] = [];

        const candidate = response.candidates?.[0];
        
        if (candidate && candidate.content?.parts?.[0]?.text) {
            text = candidate.content.parts[0].text;
            const groundingMetadata = candidate.groundingMetadata;
            
            if (groundingMetadata && groundingMetadata.groundingChunks) {
                sources = groundingMetadata.groundingChunks
                    .map((chunk: any) => ({
                        uri: chunk.web?.uri,
                        title: chunk.web?.title
                    }))
                    .filter((source: ChatSource) => source.uri && source.title);
            }
        }

        return { text, sources };

    } catch (error) {
        console.error("Gemini API Error:", error);
        return { text: "Network error. The AI Coach is currently unavailable.", sources: [] };
    }
};

// 2. AI Vision (Food Analysis)
export const analyzeFoodImage = async (base64Image: string): Promise<Partial<LogEntry> | null> => {
    try {
        const cleanBase64 = base64Image.split(',')[1] || base64Image;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
                    { text: "Identify this food. Return a JSON object with these exact keys: name (string), calories (number), protein (number), carbs (number), fats (number). Estimate values for a standard serving size. NO markdown." }
                ]
            },
            config: {
                responseMimeType: 'application/json'
            }
        });

        const text = response.text;
        if (!text) return null;
        
        return cleanAndParseJSON(text);
    } catch (error) {
        console.error("Vision API Error:", error);
        return null;
    }
};

// 3. Insights Engine
export const generateInsights = async (logs: LogEntry[], profile: UserProfile, somaticLogs: SomaticLog[] = [], biometrics?: Biometrics): Promise<string> => {
    try {
        const logData = logs.slice(0, 15).map(l => 
            `- ${l.name}: ${l.calories}kcal`
        ).join('\n');

        const somaticData = somaticLogs.slice(0, 10).map(l => 
            `- ${new Date(l.timestamp).toLocaleTimeString()}: ${l.type} level ${l.value}/5`
        ).join('\n');
        
        let bioString = "";
        if (biometrics && biometrics.lastSync > 0) {
            bioString = `Wearable Data: Sleep ${biometrics.sleepScore}%, HRV ${biometrics.hrv}ms, Steps ${biometrics.steps}.`;
        }

        const prompt = `
            Analyze these recent logs for ${profile.name} (Goal: ${profile.goal}).
            
            Food Logs:
            ${logData}

            Somatic (Feeling) Logs:
            ${somaticData}
            
            ${bioString}

            Task:
            1. Look for correlations between specific foods and Energy/Mood/Sleep/Activity.
            2. Identify if they are meeting their goal based on calorie/macro density.
            3. If HRV/Sleep is low, suggest specific recovery foods.
            4. Provide 3 bullet points of actionable "Bio-Rhythm" advice.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: "You are an elite nutrition data scientist. Be concise, encouraging, and insightful."
            }
        });

        return response.text || "No insights available yet. Log more meals!";
    } catch (error) {
        console.error("Insights API Error:", error);
        return "Could not generate insights at this time.";
    }
};

// 4. Smart Swap Engine
export const getSmartSwap = async (foodName: string, goal: string): Promise<string> => {
    try {
        const prompt = `Give me a 1-sentence "Smart Swap" for ${foodName} that aligns with the goal: "${goal}". Example format: "Try swapping X for Y to save Z calories."`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "";
    } catch (e) {
        return "";
    }
};

// 5. Bio-Age Calculator
export const calculateBioAge = async (profile: UserProfile, logs: LogEntry[]): Promise<number> => {
    const baseAge = profile.age || 30;
    const recentLogs = logs.slice(0, 10);
    if (recentLogs.length === 0) return baseAge;
    
    const avgCal = recentLogs.reduce((sum, l) => sum + l.calories, 0) / recentLogs.length;
    const diff = Math.abs(avgCal - (profile.targets.calories / 3)); 
    
    if (diff < 200) return Math.max(18, baseAge - 2);
    return baseAge + 1;
};

// 6. Menu Scanner (AR)
export const analyzeMenu = async (base64Image: string): Promise<MenuAnalysisItem[]> => {
    try {
        const cleanBase64 = base64Image.split(',')[1] || base64Image;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
                    { text: "Analyze this menu. Identify 5 key items. For each item, estimate calories, protein, and assign a tag: 'Best Choice', 'High Sodium', 'Indulgence', or 'Balanced'. Provide a short 3-word reason. Return strictly JSON array. NO markdown." }
                ]
            },
            config: {
                responseMimeType: 'application/json'
            }
        });
        const text = response.text;
        if (!text) return [];
        const res = cleanAndParseJSON(text);
        return Array.isArray(res) ? res : [];
    } catch (error) {
        console.error("Menu Scan Error:", error);
        return [];
    }
};

// 7. Receipt Scanner (Pantry)
export const analyzeReceipt = async (base64Image: string): Promise<PantryItem[]> => {
    try {
        const cleanBase64 = base64Image.split(',')[1] || base64Image;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
                    { text: "Analyze this grocery receipt. Extract items. Return JSON array with keys: name, quantity (string), expiresInDays (number est), category (Produce, Dairy, Meat, Pantry). Ignore non-food items. NO markdown." }
                ]
            },
            config: {
                responseMimeType: 'application/json'
            }
        });
        const text = response.text;
        if (!text) return [];
        const items = cleanAndParseJSON(text);
        if (!Array.isArray(items)) return [];
        return items.map((i: any) => ({ ...i, id: Date.now().toString() + Math.random(), addedAt: Date.now() }));
    } catch (error) {
        console.error("Receipt Scan Error:", error);
        return [];
    }
};

// 8. Chef Mode (Recipe Generation)
export const generateRecipeFromIngredients = async (ingredients: string[], profile: UserProfile, mood: string = "Balanced"): Promise<GeneratedRecipe | null> => {
    try {
        const prompt = `
            Create a creative recipe using these ingredients: ${ingredients.join(', ')}. 
            User Goal: ${profile.goal}.
            Chef Mood: ${mood}. 
            - "Quick": Under 15 mins, minimal cleanup.
            - "Comfort": Warm, hearty, filling.
            - "Fancy": Gourmet plating, complex flavors.
            
            Return strictly JSON object with keys: name, description, calories, protein, carbs, fats, ingredients (array of strings), steps (array of strings), prepTime, effort (string).
            NO markdown.
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json'
            }
        });

        const text = response.text;
        if (!text) return null;
        return cleanAndParseJSON(text);
    } catch (error) {
        console.error("Chef Mode Error:", error);
        return null;
    }
};