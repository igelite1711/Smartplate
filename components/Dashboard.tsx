
import React, { useContext, useState, useEffect } from 'react';
import { 
  Camera, Utensils, Wallet, Activity, Flame, Zap, 
  BarChart3, Droplet, Award, User, AlertCircle, X, MessageSquare, Plus, Trash2,
  Moon, Sun, Hourglass, Heart, Dna, ScanLine, ShoppingBag, TrendingUp, Users,
  Smile, Frown, RefreshCcw, Watch
} from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { LogEntry, UserProfile } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { GlassCard } from './ui/GlassCard';
import { Skeleton } from './ui/Skeleton';

// --- Sub Components ---

const SquadWidget = () => (
    <GlassCard className="p-4 bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 border-indigo-100 dark:border-indigo-800/50">
        <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center">
                <Users className="w-4 h-4 mr-2 text-indigo-500" /> My Squad
            </h3>
            <span className="text-[10px] font-bold bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">3 Online</span>
        </div>
        <div className="flex -space-x-2 overflow-hidden mb-3">
            <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-800 bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white text-xs font-bold">A</div>
            <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-800 bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">J</div>
            <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-800 bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center text-white text-xs font-bold">M</div>
            <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-800 bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 text-xs font-bold">+2</div>
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400">
            <span className="font-bold text-emerald-500">Alex</span> just logged a healthy lunch! 🔥
        </p>
    </GlassCard>
);

const FutureYouGraph = ({ logs, profile, totals }: { logs: LogEntry[], profile: UserProfile, totals: { calories: number } }) => {
    // Metabolic Math: Mifflin-St Jeor Equation
    // BMR = 10W + 6.25H - 5A + 5 (Male) / -161 (Female). Assuming Male/Default for simplification as gender isn't in profile yet.
    const weight = profile.weight || 70;
    const height = profile.height || 170;
    const age = profile.age || 30;
    const bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    const tdee = bmr * 1.2; // Sedentary default
    
    // Current deficit
    const currentDailyCalories = totals.calories > 0 ? totals.calories : tdee; // Use TDEE if no logs to flatline
    const dailyDeficit = tdee - currentDailyCalories;
    
    // Projection: 7700kcal deficit = ~1kg weight loss
    const data = [];
    let currentProjWeight = weight;
    
    for (let i = 0; i < 14; i++) { // 2 week projection
        // Assume consistent daily deficit
        const weightChange = (dailyDeficit / 7700); 
        currentProjWeight -= weightChange;
        data.push({ day: `D${i+1}`, weight: Number(currentProjWeight.toFixed(2)) });
    }

    const isLosing = data[data.length-1].weight < weight;

    return (
        <GlassCard className="p-4 bg-white/40 dark:bg-slate-800/40">
            <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center text-sm">
                    <TrendingUp className="w-4 h-4 mr-2 text-indigo-500" /> Future You
                </h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isLosing ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                    {isLosing ? 'On Track' : 'Maintenance'}
                </span>
            </div>
            <div className="h-24 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                         <defs>
                            <linearGradient id="lineColor" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#818cf8" />
                                <stop offset="100%" stopColor="#c084fc" />
                            </linearGradient>
                        </defs>
                        <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                            itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#6366f1' }}
                            labelStyle={{ display: 'none' }}
                        />
                        <Line type="monotone" dataKey="weight" stroke="url(#lineColor)" strokeWidth={3} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 text-center">
                Projected: <span className="font-bold text-indigo-500">{data[data.length-1].weight}kg</span> in 14 days based on today's habits.
            </p>
        </GlassCard>
    );
};

const BiometricCard = ({ onClick, connected, heartRate }: { onClick: () => void, connected: boolean, heartRate: number }) => (
    <GlassCard onClick={onClick} className={`p-3 flex items-center justify-between border-rose-200/20 cursor-pointer ${connected ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10' : 'bg-gradient-to-r from-rose-500/10 to-red-500/10'}`}>
        <div className="flex items-center">
            <div className={`p-2 rounded-full mr-3 ${connected ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-rose-100 dark:bg-rose-900/30'}`}>
                {connected ? <Watch className="w-5 h-5 text-emerald-500" /> : <Heart className="w-5 h-5 text-rose-500" />}
            </div>
            <div>
                <p className={`text-[10px] font-bold uppercase ${connected ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {connected ? 'Device Synced' : 'Connect Device'}
                </p>
                <p className="text-xl font-black text-slate-800 dark:text-white">
                    {connected ? heartRate : '--'} <span className="text-xs font-medium text-slate-400">bpm</span>
                </p>
            </div>
        </div>
        <div className="h-8 w-16">
             <svg viewBox="0 0 100 40" className={`w-full h-full fill-none stroke-2 ${connected ? 'stroke-emerald-500' : 'stroke-rose-500'}`}>
                 <polyline points="0,20 20,20 30,10 40,30 50,20 60,20 70,5 80,35 90,20 100,20" />
             </svg>
        </div>
    </GlassCard>
);

const SomaticWidget = () => {
    const { logSomatic } = useContext(AppContext)!;
    const [logged, setLogged] = useState(false);

    const handleLog = (type: 'energy' | 'mood', val: number) => {
        logSomatic(type, val);
        setLogged(true);
        setTimeout(() => setLogged(false), 2000);
    };

    if (logged) {
        return (
            <GlassCard className="p-4 flex items-center justify-center bg-emerald-500/10 border-emerald-500/30 h-[120px]">
                <p className="font-bold text-emerald-500 animate-bounce">Synced with Body.</p>
            </GlassCard>
        );
    }

    return (
        <GlassCard className="p-4 bg-gradient-to-br from-sky-50 to-cyan-50 dark:from-sky-900/20 dark:to-cyan-900/20">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center mb-3 text-sm">
                <Activity className="w-4 h-4 mr-2 text-sky-500" /> Somatic Pulse
            </h3>
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Energy</span>
                    <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map(v => (
                            <button key={v} onClick={() => handleLog('energy', v)} className="w-6 h-6 rounded-full bg-white/50 dark:bg-white/10 hover:bg-sky-500 hover:text-white text-xs font-bold transition-colors">
                                {v}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Mood</span>
                    <div className="flex space-x-2">
                        <button onClick={() => handleLog('mood', 1)} className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"><Frown className="w-4 h-4 text-red-400" /></button>
                        <button onClick={() => handleLog('mood', 3)} className="p-1 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/50 transition-colors"><Zap className="w-4 h-4 text-yellow-400" /></button>
                        <button onClick={() => handleLog('mood', 5)} className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"><Smile className="w-4 h-4 text-emerald-400" /></button>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
};

const MindfulTimer = () => {
    const [active, setActive] = useState(false);
    const [time, setTime] = useState(1200); 
    
    useEffect(() => {
        let interval: any;
        if (active && time > 0) {
            interval = setInterval(() => setTime(t => t - 1), 1000);
        }
        return () => clearInterval(interval);
    }, [active, time]);

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    };

    return (
        <GlassCard className="p-4 bg-gradient-to-br from-teal-50 to-emerald-50/50 dark:from-teal-900/20 dark:to-emerald-900/20">
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center"><Hourglass className="w-4 h-4 mr-2 text-teal-600 dark:text-teal-400"/> Zen Eating Mode</h3>
                <span className="text-xs font-mono bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300 px-2 py-1 rounded-md">{formatTime(time)}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Eat slowly to improve digestion.</p>
            <button 
                onClick={() => setActive(!active)} 
                className={`w-full py-2 rounded-xl text-xs font-bold transition-colors ${active ? 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300' : 'bg-teal-600 text-white'}`}
            >
                {active ? 'Pause Timer' : 'Start Meal Timer'}
            </button>
        </GlassCard>
    );
};

const VitalityScore = ({ score }: { score: number }) => {
    const circumference = 2 * Math.PI * 40;
    const offset = circumference - (score / 100) * circumference;
    
    return (
        <div className="relative flex items-center justify-center w-32 h-32">
             <svg className="w-full h-full transform -rotate-90">
                <circle cx="50%" cy="50%" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200 dark:text-slate-700" />
                <circle 
                    cx="50%" cy="50%" r="40" 
                    stroke="url(#gradient)" 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                />
                <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-pink-500">{score}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vitality</span>
            </div>
        </div>
    );
};

const LogList = ({ logs, deleteLogEntry }: { logs: LogEntry[], deleteLogEntry: (id: string) => void }) => (
    <div className="space-y-3">
        {logs.length === 0 ? (
            <div className="text-center p-6 bg-white/50 dark:bg-slate-800/50 rounded-2xl text-slate-500 border border-slate-100 dark:border-slate-700 border-dashed">
                <Utensils className="w-6 h-6 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium">Fuel up to see data!</p>
            </div>
        ) : (
            logs.slice(0, 4).map(log => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-50/50 dark:border-slate-700/50 animate-in slide-in-from-bottom-2">
                    <div className="flex items-center overflow-hidden">
                         <div className="w-10 h-10 bg-gradient-to-tr from-indigo-100 to-purple-100 dark:from-indigo-900 dark:to-purple-900 rounded-xl flex items-center justify-center mr-3 text-indigo-600 dark:text-indigo-300 flex-shrink-0">
                             <Utensils className="w-5 h-5" />
                         </div>
                         <div className="min-w-0">
                            <p className="font-bold text-slate-800 dark:text-slate-100 truncate text-sm">{log.name || 'Meal'}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                                {log.calories} kcal • <span className="text-emerald-500">{log.protein}g P</span>
                            </p>
                         </div>
                    </div>
                    <button onClick={() => log.id && deleteLogEntry(log.id)} className="text-slate-300 hover:text-red-400 transition-colors p-2">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            ))
        )}
    </div>
);

const FAB = ({ icon: Icon, label, onClick, color }: { icon: any, label: string, onClick: () => void, color: string }) => (
    <button 
        onClick={onClick} 
        className={`flex flex-col items-center justify-center w-16 h-16 ${color} text-white rounded-2xl shadow-xl shadow-indigo-900/20 active:scale-90 transition-all group border border-white/20 backdrop-blur-md`}
    >
        <Icon className="w-6 h-6 group-hover:scale-110 transition-transform" />
    </button>
);

export const Dashboard = ({ setView }: { setView: (v: string) => void }) => {
    const context = useContext(AppContext);
    if (!context) return null;

    const { profile, totals, water, addWater, streak, logs, setQuickAddOpen, alerts, setAlerts, deleteLogEntry, theme, toggleTheme, vitalityScore, bioAge, isAuthReady, playSound, recalibratePlan, connectedDevice, biometrics } = context;

    if (!isAuthReady || !profile) {
        return (
            <div className="p-4 pt-6 h-full overflow-y-auto pb-24">
                 <Skeleton className="h-8 w-48 mb-4" />
                 <div className="grid grid-cols-2 gap-3 mb-6">
                    <Skeleton className="col-span-1 aspect-square rounded-3xl" />
                    <Skeleton className="col-span-1 aspect-square rounded-3xl" />
                    <Skeleton className="col-span-2 h-32 rounded-3xl" />
                </div>
            </div>
        );
    }

    const todayLogs = logs.filter(log => {
        // @ts-ignore
        if (!log.timestamp?.seconds) return true;
        // @ts-ignore
        const logDate = new Date(log.timestamp.seconds * 1000).toDateString();
        return logDate === new Date().toDateString();
    });

    const isOverLimit = totals.calories > (profile.targets.calories || 2000);

    const removeAlert = (id: number) => setAlerts(prev => prev.filter(a => a.id !== id));

    return (
        <div className="p-4 pt-6 h-full overflow-y-auto pb-24 text-slate-900 dark:text-white">
            {/* Top Bar */}
            <div className="flex justify-between items-start mb-6">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">{new Date().toLocaleDateString(undefined, {weekday: 'long', month: 'long', day: 'numeric'})}</p>
                    <h1 className="text-2xl font-black">Hello, {profile?.name.split(' ')[0]}</h1>
                </div>
                <div className="flex space-x-2">
                    <button onClick={toggleTheme} className="p-3 rounded-full bg-white/10 dark:bg-white/5 border border-slate-200/20 dark:border-white/10 backdrop-blur-md shadow-sm active:scale-95 transition-transform">
                        {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-300" /> : <Moon className="w-5 h-5 text-indigo-600" />}
                    </button>
                    <button onClick={() => setView('settings')} className="p-3 rounded-full bg-white/10 dark:bg-white/5 border border-slate-200/20 dark:border-white/10 backdrop-blur-md shadow-sm active:scale-95 transition-transform">
                        <User className="w-5 h-5 text-indigo-600 dark:text-white" />
                    </button>
                </div>
            </div>

            {/* Alerts */}
            <div className="space-y-2 mb-4">
                {isOverLimit && (
                    <div className="flex items-center justify-between p-3 rounded-xl shadow-lg bg-red-500 text-white animate-in slide-in-from-top-2 fade-in duration-300">
                        <div className="flex items-center">
                            <AlertCircle className="w-5 h-5 mr-2" />
                            <div>
                                <p className="text-xs font-bold">Target Exceeded</p>
                                <p className="text-[10px] opacity-90">Don't worry. We can fix this.</p>
                            </div>
                        </div>
                        <button 
                            onClick={recalibratePlan} 
                            className="bg-white/20 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-white/30 transition-colors flex items-center"
                        >
                            <RefreshCcw className="w-3 h-3 mr-1" /> Recalibrate
                        </button>
                    </div>
                )}
                {alerts.map(alert => (
                    <div key={alert.id} className={`flex items-center justify-between p-3 rounded-xl shadow-lg animate-in slide-in-from-top-2 fade-in duration-300 ${alert.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white'}`}>
                        <div className="flex items-center">
                            {alert.type === 'success' ? <Award className="w-5 h-5 mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                            <p className="text-xs font-bold">{alert.msg}</p>
                        </div>
                        <button onClick={() => removeAlert(alert.id)}><X className="w-4 h-4 opacity-80" /></button>
                    </div>
                ))}
            </div>

            {/* BENTO GRID */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                
                {/* 1. Vitality Score */}
                <GlassCard className="col-span-1 row-span-1 flex flex-col items-center justify-center p-2 aspect-square bg-white dark:bg-slate-800/40">
                    <VitalityScore score={vitalityScore} />
                    <p className="text-xs font-medium text-slate-400 mt-1">Vitality Score</p>
                </GlassCard>

                {/* 2. Bio Age & Streak */}
                <div className="col-span-1 flex flex-col gap-3">
                    <GlassCard className="flex-1 p-3 flex items-center justify-between bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white border-none">
                        <div>
                            <p className="text-[10px] font-bold opacity-80 uppercase">Bio Age</p>
                            <p className="text-2xl font-black">{bioAge}</p>
                        </div>
                        <Dna className="w-6 h-6 opacity-50" />
                    </GlassCard>
                    <GlassCard className="flex-1 p-3 flex items-center justify-between bg-gradient-to-r from-amber-400 to-orange-500 text-white border-none">
                         <div>
                            <p className="text-[10px] font-bold opacity-80 uppercase">Streak</p>
                            <p className="text-2xl font-black">{streak} <span className="text-sm font-medium">days</span></p>
                        </div>
                        <Flame className="w-6 h-6 opacity-50" />
                    </GlassCard>
                </div>

                {/* 3. Somatic Pulse */}
                <div className="col-span-2">
                    <SomaticWidget />
                </div>

                {/* 4. Biometric / Wearable Link */}
                <div className="col-span-2">
                    <BiometricCard onClick={() => setView('wearables')} connected={!!connectedDevice} heartRate={biometrics.restingHeartRate} />
                </div>

                {/* 5. Future You (Real Math) */}
                <div className="col-span-2">
                    <FutureYouGraph logs={logs} profile={profile} totals={totals} />
                </div>

                {/* 6. Hydration */}
                <GlassCard className="col-span-2 p-4 bg-blue-50/50 dark:bg-blue-900/20 border-blue-100/50 dark:border-blue-800/30">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center"><Droplet className="w-4 h-4 mr-2 text-blue-500"/> Hydration</h3>
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{water * 250}ml</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <div className="flex space-x-1">
                            {Array(10).fill(0).map((_, i) => (
                                <div key={i} className={`w-2 h-6 rounded-full transition-all duration-300 ${i < water ? 'bg-blue-500 scale-110' : 'bg-blue-200 dark:bg-blue-900'}`}></div>
                            ))}
                        </div>
                        <button onClick={addWater} className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg active:scale-90 transition-transform">
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                </GlassCard>

                {/* 7. Squad Widget */}
                <div className="col-span-2">
                    <SquadWidget />
                </div>

                {/* 8. Zen Mode */}
                <div className="col-span-2">
                    <MindfulTimer />
                </div>

                {/* 9. Recent Logs */}
                <div className="col-span-2 mt-2">
                     <h3 className="font-bold mb-3 flex items-center text-slate-900 dark:text-white">
                        <Wallet className="w-4 h-4 mr-2 opacity-50" /> Today's Fuel
                     </h3>
                     <LogList logs={todayLogs} deleteLogEntry={deleteLogEntry} />
                </div>
            </div>

            {/* Floating Dock */}
            <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-30">
                <div className="flex items-center space-x-6">
                     <FAB icon={ScanLine} label="Menu" onClick={() => { playSound('swoosh'); setView('menu'); }} color="bg-gradient-to-br from-rose-500 to-pink-600" />
                     <FAB icon={Utensils} label="Log" onClick={() => { playSound('pop'); setQuickAddOpen(true); }} color="bg-gradient-to-br from-indigo-500 to-violet-600" />
                     <FAB icon={ShoppingBag} label="Pantry" onClick={() => { playSound('swoosh'); setView('pantry'); }} color="bg-gradient-to-br from-emerald-500 to-teal-600" />
                </div>
            </div>
        </div>
    );
};
