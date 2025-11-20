import React, { useContext, useState } from 'react';
import { ArrowLeft, Trophy, Brain, Zap, Lock, Dumbbell, Droplet, Flame, Utensils, CheckCircle, Wallet, Star, RefreshCw } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { GlassCard } from './ui/GlassCard';
import { Skeleton } from './ui/Skeleton';

export const InsightsView = ({ setView }: { setView: (v: string) => void }) => {
    const context = useContext(AppContext);
    if (!context) return null;
    const { achievements, getInsights, profile, logs, water, streak, totals } = context;
    
    const [insightText, setInsightText] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerateInsights = async () => {
        setIsLoading(true);
        const text = await getInsights();
        setInsightText(text);
        setIsLoading(false);
    };

    const getIcon = (name: string) => {
        switch(name) {
            case 'Droplet': return Droplet;
            case 'Flame': return Flame;
            case 'Dumbbell': return Dumbbell;
            case 'Wallet': return Wallet;
            default: return Utensils;
        }
    };

    return (
        <div className="p-4 pt-8 h-full overflow-y-auto pb-24 transition-colors duration-500 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white">
            <div className="flex items-center mb-6">
                 <button onClick={() => setView('dashboard')} className="p-2 rounded-full hover:bg-white/10 active:scale-95 transition-all mr-2">
                    <ArrowLeft className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                </button>
                <h1 className="text-2xl font-black flex items-center">
                    <Brain className="w-8 h-8 text-indigo-500 mr-2" />
                    Insights
                </h1>
            </div>

            {/* AI Insights Engine */}
            <div className="relative mb-8 group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-3xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                <div className="relative p-6 bg-slate-900 rounded-3xl leading-none flex items-top justify-start space-x-6">
                     <div className="space-y-2 w-full">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-white flex items-center">
                                <Zap className="w-5 h-5 text-yellow-400 mr-2" /> Bio-Rhythm Engine
                            </h2>
                            <span className="text-[10px] font-bold bg-white/10 text-white px-2 py-1 rounded border border-white/20">BETA</span>
                        </div>
                        
                        <p className="text-slate-300 text-sm mb-6 font-light leading-relaxed">
                            AI-powered analysis of your metabolic patterns based on {logs.length} logs.
                        </p>

                        {!insightText && !isLoading && (
                            <button 
                                onClick={handleGenerateInsights}
                                className="w-full py-3 bg-white text-slate-900 font-bold rounded-xl shadow-lg active:scale-95 transition-transform hover:bg-indigo-50"
                            >
                                Generate Report
                            </button>
                        )}

                        {isLoading && (
                            <div className="space-y-3">
                                <Skeleton className="h-4 w-full bg-slate-700" />
                                <Skeleton className="h-4 w-3/4 bg-slate-700" />
                                <Skeleton className="h-4 w-5/6 bg-slate-700" />
                            </div>
                        )}

                        {insightText && (
                            <div className="bg-white/10 p-4 rounded-xl animate-in fade-in border border-white/10">
                                <div className="prose prose-invert prose-sm" dangerouslySetInnerHTML={{ __html: insightText.replace(/\n/g, '<br/>').replace(/- /g, '• ') }} />
                                <button onClick={() => setInsightText(null)} className="mt-4 text-xs text-indigo-300 hover:text-white flex items-center font-bold">
                                    <RefreshCw className="w-3 h-3 mr-1" /> Refresh
                                </button>
                            </div>
                        )}
                     </div>
                </div>
            </div>

            {/* Gamification Section */}
            <h2 className="text-xs font-bold uppercase tracking-widest mb-4 ml-1 text-slate-500 dark:text-slate-400 flex items-center">
                <Trophy className="w-4 h-4 mr-2 text-yellow-500" /> Trophy Case
            </h2>
            <div className="grid grid-cols-2 gap-4">
                {achievements.map(ach => {
                    const Icon = getIcon(ach.icon);
                    const achievementContext = { logs, water, streak, totals };
                    const current = ach.progress ? ach.progress(achievementContext) : 0;
                    const target = ach.targetValue || 1;
                    const percent = ach.unlocked ? 100 : Math.min(100, Math.floor((current / target) * 100));

                    return (
                        <GlassCard key={ach.id} className={`p-4 flex flex-col justify-between h-full border ${ach.unlocked ? 'border-indigo-500/30 bg-indigo-500/5' : 'border-white/10 dark:border-white/5'}`}>
                            <div>
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-lg ${ach.unlocked ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white' : 'bg-slate-200/50 dark:bg-slate-700/50 text-slate-400'}`}>
                                    {ach.unlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                                </div>
                                <h3 className="font-bold text-sm mb-1 text-slate-900 dark:text-white">{ach.title}</h3>
                                <p className="text-[10px] leading-tight text-slate-500 dark:text-slate-400">{ach.description}</p>
                            </div>
                            
                            <div className="mt-4">
                                {ach.unlocked ? (
                                    <div className="flex items-center text-emerald-500 text-[10px] font-black uppercase tracking-wide">
                                        <CheckCircle className="w-3 h-3 mr-1" /> Unlocked
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                                            <span>{Math.floor(current)} / {target}</span>
                                            <span>{Math.floor(percent)}%</span>
                                        </div>
                                        <div className="w-full bg-slate-200/30 dark:bg-slate-700/30 rounded-full h-1.5 overflow-hidden">
                                            <div 
                                                className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                                                style={{ width: `${percent}%` }}
                                            ></div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </GlassCard>
                    );
                })}
            </div>
        </div>
    );
};