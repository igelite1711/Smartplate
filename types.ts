
export interface Targets {
    calories: number;
    protein: number;
    fats: number;
    carbs: number;
}

export interface UserProfile {
    name: string;
    email: string;
    uid?: string;
    goal: string;
    budget: string;
    weight: number;
    height: number;
    age?: number;
    targets: Targets;
    isPro?: boolean;
}

export interface LogEntry {
    id?: string;
    name: string;
    calories: number;
    protein: number;
    fats: number;
    carbs: number;
    fat?: number; 
    energyLevel?: number; 
    cost?: number; 
    timestamp?: { seconds: number, nanos: number } | any;
    smartSwap?: string; 
}

export interface SomaticLog {
    id: string;
    timestamp: number;
    type: 'energy' | 'mood';
    value: number; // 1-5 Scale
    note?: string;
}

export interface Biometrics {
    steps: number;
    sleepScore: number; // 0-100
    hrv: number; // ms
    restingHeartRate: number;
    activeCalories: number;
    lastSync: number;
}

export type ConnectedDeviceBrand = 'oura' | 'apple' | 'whoop' | 'garmin' | 'fitbit' | null;

export interface Recipe {
    id: number;
    name: string;
    calories: number;
    protein: number;
    fats: number;
    carbs: number;
    cost: number;
    type: string;
    tags: string[];
    ingredients: string[];
}

export interface GeneratedRecipe {
    name: string;
    description: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    ingredients: string[];
    steps: string[];
    prepTime: string;
    effort?: string;
}

export interface DayPlan {
    day: string;
    meals: Recipe[];
}

export interface Alert {
    id: number;
    type: 'warn' | 'info' | 'success' | 'neutral';
    msg: string;
    action?: { label: string; onClick: () => void };
}

export interface ChatSource {
    uri: string;
    title: string;
}

export interface ChatMessage {
    role: 'user' | 'ai';
    text: string;
    sources?: ChatSource[];
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string; 
    unlocked: boolean;
    condition: (ctx: any) => boolean;
    targetValue?: number;
    progress?: (ctx: any) => number;
}

export interface SquadMember {
    id: string;
    name: string;
    streak: number;
    lastActivity: string;
    status: 'active' | 'resting';
    avatarColor: string;
}

export type Theme = 'light' | 'dark' | 'midnight';

export type CircadianTheme = 'morning' | 'afternoon' | 'evening' | 'night';

export interface PantryItem {
    id: string;
    name: string;
    quantity: string;
    expiresInDays: number;
    category: string;
    addedAt: number;
}

export interface MenuAnalysisItem {
    name: string;
    calories: number;
    protein: number;
    tag: 'Best Choice' | 'High Protein' | 'High Sodium' | 'Indulgence' | 'Balanced';
    reason: string;
}

// Declare global variables injected by the environment
declare global {
    interface Window {
        __app_id?: string;
        __firebase_config?: string;
        __initial_auth_token?: string;
    }
}