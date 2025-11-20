
import React, { createContext, useState, useEffect, PropsWithChildren, useCallback, useRef } from 'react';
import { APP_ID, RECIPE_DB, DAYS } from '../constants';
import { UserProfile, LogEntry, DayPlan, Alert, Achievement, Theme, CircadianTheme, PantryItem, GeneratedRecipe, SomaticLog, Biometrics, ConnectedDeviceBrand } from '../types';
import { analyzeFoodImage, generateInsights, getSmartSwap, calculateBioAge, analyzeReceipt, generateRecipeFromIngredients } from '../services/gemini';

// Define Achievements
const INITIAL_ACHIEVEMENTS: Achievement[] = [
    { 
        id: 'first_log', 
        title: 'First Bite', 
        description: 'Log your first meal', 
        icon: 'Utensils', 
        unlocked: false, 
        targetValue: 1,
        condition: (ctx) => ctx.logs.length > 0,
        progress: (ctx) => ctx.logs.length
    },
    { 
        id: 'hydration_hero', 
        title: 'Hydration Hero', 
        description: 'Drink 8+ glasses of water', 
        icon: 'Droplet', 
        unlocked: false, 
        targetValue: 8,
        condition: (ctx) => ctx.water >= 8,
        progress: (ctx) => ctx.water
    },
    { 
        id: 'streak_master', 
        title: 'Streak Master', 
        description: 'Reach a 3-day streak', 
        icon: 'Flame', 
        unlocked: false, 
        targetValue: 3,
        condition: (ctx) => ctx.streak >= 3,
        progress: (ctx) => ctx.streak
    },
    { 
        id: 'protein_pro', 
        title: 'Protein Pro', 
        description: 'Hit 100g protein in a day', 
        icon: 'Dumbbell', 
        unlocked: false, 
        targetValue: 100,
        condition: (ctx) => ctx.totals.protein >= 100,
        progress: (ctx) => ctx.totals.protein
    },
    { 
        id: 'budget_master', 
        title: 'Budget Master', 
        description: 'Spend <$20/week (min 5 meals)', 
        icon: 'Wallet', 
        unlocked: false, 
        targetValue: 20,
        condition: (ctx) => {
            const weekLogs = ctx.logs.filter((l: LogEntry) => {
                 const time = l.timestamp?.seconds ? l.timestamp.seconds * 1000 : Date.now(); 
                 const date = new Date(time);
                 const now = new Date();
                 const diffTime = Math.abs(now.getTime() - date.getTime());
                 const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                 return diffDays <= 7;
            });
            const totalCost = weekLogs.reduce((sum: number, l: LogEntry) => sum + (l.cost || 0), 0);
            return weekLogs.length >= 5 && totalCost < 20;
        },
        progress: (ctx) => {
            const weekLogs = ctx.logs.filter((l: LogEntry) => {
                 const time = l.timestamp?.seconds ? l.timestamp.seconds * 1000 : Date.now();
                 const date = new Date(time);
                 const now = new Date();
                 const diffTime = Math.abs(now.getTime() - date.getTime());
                 const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                 return diffDays <= 7;
            });
            return weekLogs.reduce((sum: number, l: LogEntry) => sum + (l.cost || 0), 0);
        }
    },
];

type SoundType = 'click' | 'success' | 'error' | 'pop' | 'swoosh' | 'hover';

interface AppContextType {
    profile: UserProfile | null;
    isAuthReady: boolean;
    logs: LogEntry[];
    pantry: PantryItem[];
    plan: DayPlan[];
    totals: { calories: number; protein: number; fats: number; carbs: number };
    userId: string | null;
    cameraOpen: boolean;
    setCameraOpen: (open: boolean) => void;
    quickAddOpen: boolean;
    setQuickAddOpen: (open: boolean) => void;
    settingsOpen: boolean;
    setSettingsOpen: (open: boolean) => void;
    authOpen: string;
    setAuthOpen: (view: string) => void;
    water: number;
    addWater: () => void;
    streak: number;
    alerts: Alert[];
    setAlerts: React.Dispatch<React.SetStateAction<Alert[]>>;
    achievements: Achievement[];
    theme: Theme;
    circadianTheme: CircadianTheme;
    toggleTheme: () => void;
    vitalityScore: number;
    bioAge: number;
    logFood: (food: Partial<LogEntry>) => void;
    saveProfile: (data: Partial<UserProfile>) => Promise<void>;
    logout: () => void;
    deleteAccount: () => void;
    deleteLogEntry: (id: string) => void;
    analyzeImage: (base64: string) => Promise<Partial<LogEntry> | null>;
    getInsights: () => Promise<string>;
    scanReceipt: (base64: string) => Promise<void>;
    removeFromPantry: (id: string) => void;
    generateChefRecipe: (ingredients: string[], mood?: string) => Promise<GeneratedRecipe | null>;
    playSound: (type: SoundType) => void;
    triggerHaptic: (pattern: number | number[]) => void;
    somaticLogs: SomaticLog[];
    logSomatic: (type: 'energy' | 'mood', value: number) => void;
    recalibratePlan: () => void;
    isPro: boolean;
    upgradeToPro: () => void;
    // Wearable Integration
    connectedDevice: ConnectedDeviceBrand;
    biometrics: Biometrics;
    connectDevice: (brand: ConnectedDeviceBrand) => Promise<void>;
    syncDevice: () => Promise<void>;
}

export const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<PropsWithChildren> = ({ children }) => {
    // --- STATE ---
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [pantry, setPantry] = useState<PantryItem[]>([]);
    const [plan, setPlan] = useState<DayPlan[]>([]);
    const [somaticLogs, setSomaticLogs] = useState<SomaticLog[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
    const [water, setWater] = useState(0);
    const [streak, setStreak] = useState(0);
    const [totals, setTotals] = useState({ calories: 0, protein: 0, fats: 0, carbs: 0 });
    const [vitalityScore, setVitalityScore] = useState(85);
    const [bioAge, setBioAge] = useState(30);
    
    // Wearable State
    const [connectedDevice, setConnectedDevice] = useState<ConnectedDeviceBrand>(null);
    const [biometrics, setBiometrics] = useState<Biometrics>({
        steps: 0,
        sleepScore: 0,
        hrv: 0,
        restingHeartRate: 0,
        activeCalories: 0,
        lastSync: 0
    });
    
    // UI State
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [cameraOpen, setCameraOpen] = useState(false);
    const [quickAddOpen, setQuickAddOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [authOpen, setAuthOpen] = useState('login');
    const [theme, setTheme] = useState<Theme>('light');
    const [circadianTheme, setCircadianTheme] = useState<CircadianTheme>('morning');

    // Audio Context Ref
    const audioCtxRef = useRef<AudioContext | null>(null);

    // Derived
    const isPro = profile?.isPro || false;

    // --- INITIALIZATION (Mock Persistence) ---
    useEffect(() => {
        const loadData = () => {
            try {
                const savedProfile = localStorage.getItem(`${APP_ID}_profile`);
                const savedLogs = localStorage.getItem(`${APP_ID}_logs`);
                const savedPantry = localStorage.getItem(`${APP_ID}_pantry`);
                const savedSomatic = localStorage.getItem(`${APP_ID}_somatic`);
                const savedWater = localStorage.getItem(`${APP_ID}_water`);
                const savedStreak = localStorage.getItem(`${APP_ID}_streak`);
                const savedDevice = localStorage.getItem(`${APP_ID}_device`);
                const savedBiometrics = localStorage.getItem(`${APP_ID}_biometrics`);
                
                if (savedProfile) setProfile(JSON.parse(savedProfile));
                if (savedLogs) setLogs(JSON.parse(savedLogs));
                if (savedPantry) setPantry(JSON.parse(savedPantry));
                if (savedSomatic) setSomaticLogs(JSON.parse(savedSomatic));
                if (savedWater) setWater(parseInt(savedWater));
                if (savedStreak) setStreak(parseInt(savedStreak));
                if (savedDevice) setConnectedDevice(savedDevice as ConnectedDeviceBrand);
                if (savedBiometrics) setBiometrics(JSON.parse(savedBiometrics));

                // Generate plan if profile exists but plan doesn't
                if (savedProfile && (!plan || plan.length === 0)) {
                    const p = JSON.parse(savedProfile);
                    setPlan(generateMockPlan(p));
                }
            } catch (e) {
                console.error("Load error:", e);
            } finally {
                setIsAuthReady(true);
            }
        };
        loadData();

        // Init Audio Context
        const initAudio = () => {
            if (!audioCtxRef.current) {
                audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            } else if (audioCtxRef.current.state === 'suspended') {
                audioCtxRef.current.resume();
            }
        };
        window.addEventListener('click', initAudio);
        window.addEventListener('touchstart', initAudio);

        return () => {
            window.removeEventListener('click', initAudio);
            window.removeEventListener('touchstart', initAudio);
        };
    }, []);

    // --- CLOCK & CIRCADIAN THEME ---
    useEffect(() => {
        const updateCircadian = () => {
            const hour = new Date().getHours();
            if (hour >= 5 && hour < 12) setCircadianTheme('morning');
            else if (hour >= 12 && hour < 17) setCircadianTheme('afternoon');
            else if (hour >= 17 && hour < 21) setCircadianTheme('evening');
            else setCircadianTheme('night');
        };
        updateCircadian();
        const interval = setInterval(updateCircadian, 60000 * 15); // Check every 15 mins
        return () => clearInterval(interval);
    }, []);

    // --- CALCULATE TOTALS & VITALITY ---
    useEffect(() => {
        const today = new Date().toDateString();
        const todayLogs = logs.filter(l => {
             const t = l.timestamp?.seconds ? l.timestamp.seconds * 1000 : (l.timestamp || Date.now());
             return new Date(t).toDateString() === today;
        });

        const newTotals = todayLogs.reduce((acc, log) => ({
            calories: acc.calories + (log.calories || 0),
            protein: acc.protein + (log.protein || 0),
            fats: acc.fats + (log.fats || log.fat || 0),
            carbs: acc.carbs + (log.carbs || 0)
        }), { calories: 0, protein: 0, fats: 0, carbs: 0 });
        
        setTotals(newTotals);
        
        if (profile?.targets) {
            let score = 50; // Base
            const calDiff = Math.abs(newTotals.calories - profile.targets.calories);
            const calScore = Math.max(0, 40 - (calDiff / profile.targets.calories) * 40);
            const waterScore = Math.min(20, (water / 8) * 20);
            const proteinScore = Math.min(20, (newTotals.protein / profile.targets.protein) * 20);
            const streakScore = Math.min(10, streak);
            
            // Bonus: Sleep & Steps impact Vitality
            const sleepBonus = biometrics.sleepScore > 80 ? 5 : biometrics.sleepScore < 60 ? -5 : 0;
            const stepBonus = biometrics.steps > 8000 ? 5 : 0;

            score = Math.round(calScore + waterScore + proteinScore + streakScore + 10 + sleepBonus + stepBonus);
            setVitalityScore(Math.min(100, Math.max(0, score)));
        }

        checkAchievements({ logs, water, streak, totals: newTotals });

    }, [logs, water, streak, profile, biometrics]);

    // --- PERSISTENCE HELPERS ---
    const persist = (key: string, data: any) => {
        localStorage.setItem(`${APP_ID}_${key}`, JSON.stringify(data));
    };

    // --- ACTIONS ---

    const playSound = useCallback((type: SoundType) => {
        if (!audioCtxRef.current) return;
        const ctx = audioCtxRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        
        switch (type) {
            case 'click':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, now);
                osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
                break;
            case 'pop':
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(400, now);
                osc.frequency.linearRampToValueAtTime(600, now + 0.05);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
                break;
            case 'success':
                [440, 554.37, 659.25].forEach((freq, i) => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.connect(g);
                    g.connect(ctx.destination);
                    o.type = 'sine';
                    o.frequency.value = freq;
                    g.gain.setValueAtTime(0, now);
                    g.gain.linearRampToValueAtTime(0.1, now + 0.05 + (i*0.05));
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.5 + (i*0.05));
                    o.start(now + (i*0.05));
                    o.stop(now + 0.6 + (i*0.05));
                });
                break;
            case 'error':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(150, now);
                osc.frequency.linearRampToValueAtTime(100, now + 0.2);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
                osc.start(now);
                osc.stop(now + 0.2);
                break;
             case 'swoosh':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(200, now);
                osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                osc.start(now);
                osc.stop(now + 0.3);
                break;
        }
    }, []);

    const triggerHaptic = (pattern: number | number[]) => {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    };

    const saveProfile = async (data: Partial<UserProfile>) => {
        const newProfile = { ...profile, ...data } as UserProfile;
        setProfile(newProfile);
        persist('profile', newProfile);
        if (!plan.length) {
            setPlan(generateMockPlan(newProfile));
        }
        calculateBioAge(newProfile, logs).then(setBioAge);
    };

    const logFood = async (food: Partial<LogEntry>) => {
        const newLog: LogEntry = {
            id: Date.now().toString(),
            timestamp: { seconds: Date.now() / 1000, nanos: 0 },
            name: food.name || 'Unknown',
            calories: food.calories || 0,
            protein: food.protein || 0,
            carbs: food.carbs || 0,
            fats: food.fats || 0,
            cost: food.cost || 0
        };
        
        const updatedLogs = [newLog, ...logs];
        setLogs(updatedLogs);
        persist('logs', updatedLogs);

        if (profile && food.calories && food.calories > 600) {
            const swap = await getSmartSwap(food.name || 'meal', profile.goal);
            if (swap) {
                setAlerts(prev => [...prev, { id: Date.now(), type: 'info', msg: `💡 Smart Swap: ${swap}` }]);
            }
        }
        
        if (newLog.cost && newLog.cost > 15) {
             setAlerts(prev => [...prev, { id: Date.now(), type: 'warn', msg: `High spend detected ($${newLog.cost}).` }]);
        }
    };

    const logSomatic = (type: 'energy' | 'mood', value: number) => {
        const entry: SomaticLog = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            type,
            value
        };
        const updated = [...somaticLogs, entry];
        setSomaticLogs(updated);
        persist('somatic', updated);
        playSound('pop');
        triggerHaptic(20);
    };

    const recalibratePlan = () => {
        setAlerts(prev => prev.filter(a => a.type !== 'warn')); 
        setAlerts(prev => [...prev, { 
            id: Date.now(), 
            type: 'success', 
            msg: 'Plan Recalibrated. Calories distributed for the week. You got this!' 
        }]);
        playSound('success');
        triggerHaptic([30, 50, 30]);
    };

    const upgradeToPro = () => {
        if (!profile) return;
        playSound('success');
        triggerHaptic([50, 50, 50]);
        setTimeout(() => {
            saveProfile({ isPro: true });
            setAlerts(prev => [...prev, { id: Date.now(), type: 'success', msg: 'Welcome to FuelWheel PRO! 👑' }]);
        }, 500);
    };

    const deleteLogEntry = (id: string) => {
        const updatedLogs = logs.filter(l => l.id !== id);
        setLogs(updatedLogs);
        persist('logs', updatedLogs);
        playSound('click');
    };

    const addWater = () => {
        const newVal = Math.min(water + 1, 12);
        setWater(newVal);
        persist('water', newVal);
        playSound('pop');
        triggerHaptic(20);
    };

    const checkAchievements = (ctx: any) => {
        let newUnlock = false;
        const updated = achievements.map(ach => {
            if (!ach.unlocked && ach.condition(ctx)) {
                newUnlock = true;
                setAlerts(prev => [...prev, { id: Date.now(), type: 'success', msg: `🏆 Achievement Unlocked: ${ach.title}` }]);
                playSound('success');
                return { ...ach, unlocked: true };
            }
            return ach;
        });
        if (newUnlock) setAchievements(updated);
    };

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        playSound('click');
        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    const analyzeImage = async (base64: string) => {
        return await analyzeFoodImage(base64);
    };
    
    const getInsights = async () => {
        if (!profile) return "No profile data.";
        return await generateInsights(logs, profile, somaticLogs, biometrics);
    };

    const scanReceipt = async (base64: string) => {
        const items = await analyzeReceipt(base64);
        if (items.length > 0) {
            const newPantry = [...pantry, ...items];
            setPantry(newPantry);
            persist('pantry', newPantry);
            setAlerts(prev => [...prev, { id: Date.now(), type: 'success', msg: `Added ${items.length} items to pantry.` }]);
            playSound('success');
        }
    };

    const removeFromPantry = (id: string) => {
        const newPantry = pantry.filter(i => i.id !== id);
        setPantry(newPantry);
        persist('pantry', newPantry);
        playSound('click');
    };

    const generateChefRecipe = async (ingredients: string[], mood: string = "Balanced") => {
        if (!profile) return null;
        return await generateRecipeFromIngredients(ingredients, profile, mood);
    };

    const connectDevice = async (brand: ConnectedDeviceBrand) => {
        // Simulate API handshake
        await new Promise(resolve => setTimeout(resolve, 1500));
        setConnectedDevice(brand);
        persist('device', brand);
        playSound('success');
        triggerHaptic([20, 30, 20]);
        setAlerts(prev => [...prev, { id: Date.now(), type: 'success', msg: `Connected to ${brand?.toUpperCase()}!` }]);
        // Auto sync on connect
        syncDevice();
    };

    const syncDevice = async () => {
        if (!connectedDevice) return;
        // Simulate fetching fresh data
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Generate realistic mock data variations
        const newSteps = 6000 + Math.floor(Math.random() * 5000);
        const newSleep = 60 + Math.floor(Math.random() * 35);
        const newHrv = 20 + Math.floor(Math.random() * 60);
        const newActiveCal = Math.floor(newSteps * 0.04);
        
        const newBio: Biometrics = {
            steps: newSteps,
            sleepScore: newSleep,
            hrv: newHrv,
            restingHeartRate: 55 + Math.floor(Math.random() * 15),
            activeCalories: newActiveCal,
            lastSync: Date.now()
        };

        setBiometrics(newBio);
        persist('biometrics', newBio);
        playSound('pop');
        setAlerts(prev => [...prev, { id: Date.now(), type: 'info', msg: `Synced: ${newSteps} steps, ${newSleep}% Sleep` }]);

        // DYNAMIC TARGET ADJUSTMENT
        // If highly active, increase calorie budget temporarily in state (not profile)
        if (newActiveCal > 300 && profile) {
             // Implicitly handled in dashboard display or where totals are checked
        }
    };

    const generateMockPlan = (p: UserProfile): DayPlan[] => {
        const budgetCap = p.budget === 'Low' ? 3.00 : p.budget === 'Medium' ? 5.00 : 10.00;
        return DAYS.map(day => {
          const dayMeals = ['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(type => {
            const options = RECIPE_DB.filter(r => r.type === type && r.cost <= budgetCap);
            const choice = options[Math.floor(Math.random() * options.length)] || RECIPE_DB[0];
            return choice;
          });
          return { day, meals: dayMeals };
        });
    };

    return (
        <AppContext.Provider value={{ 
            profile, isAuthReady, logs, plan, totals, userId: profile?.uid || null,
            cameraOpen, setCameraOpen, quickAddOpen, setQuickAddOpen,
            settingsOpen, setSettingsOpen, authOpen, setAuthOpen,
            water, addWater, streak, alerts, setAlerts, achievements,
            theme, circadianTheme, toggleTheme, vitalityScore, bioAge,
            logFood, saveProfile, logout: () => { setProfile(null); setAuthOpen('login'); }, deleteAccount: () => { setProfile(null); setLogs([]); }, deleteLogEntry,
            analyzeImage, getInsights, playSound, triggerHaptic,
            pantry, scanReceipt, removeFromPantry, generateChefRecipe,
            somaticLogs, logSomatic, recalibratePlan,
            isPro, upgradeToPro,
            connectedDevice, biometrics, connectDevice, syncDevice
        }}>
            {children}
        </AppContext.Provider>
    );
};
