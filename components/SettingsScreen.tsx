
import React, { useState, useContext } from 'react';
import { ArrowLeft, Settings, User, Mail, Globe, TrendingUp, Wallet, Activity, LogOut, Trash2, Check, DollarSign } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { Modal } from './ui/Modal';
import { InputField } from './ui/InputField';
import { UserProfile } from '../types';
import { GlassCard } from './ui/GlassCard';

export const SettingsScreen = ({ setView }: { setView: (v: string) => void }) => {
    const context = useContext(AppContext);
    if (!context) return null;

    const { profile, saveProfile, logout, deleteAccount, logs } = context;
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState<Partial<UserProfile>>(profile || {});

    const handleSave = async () => {
        if (!editData.goal) return;
        const targets = {
            calories: editData.goal.includes('Lose') ? 2000 : editData.goal.includes('Muscle') ? 2800 : 2300,
            protein: editData.goal.includes('Lose') ? 140 : 180,
            fats: editData.goal.includes('Lose') ? 60 : 80,
            carbs: editData.goal.includes('Lose') ? 180 : 250
        };
        await saveProfile({...editData, targets});
        setIsEditing(false);
    };

    const getWeeklyBudgetLimit = () => {
        switch(profile?.budget) {
            case 'Low': return 63; 
            case 'High': return 210; 
            default: return 105; 
        }
    };

    const calculateWeeklySpend = () => {
        const now = new Date();
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return logs
            .filter(log => {
                // @ts-ignore
                const logTime = log.timestamp?.seconds ? log.timestamp.seconds * 1000 : (log.timestamp || Date.now());
                return new Date(logTime) >= oneWeekAgo;
            })
            .reduce((total, log) => total + (log.cost || 0), 0);
    };

    const weeklySpend = calculateWeeklySpend();
    const weeklyLimit = getWeeklyBudgetLimit();
    const spendPercentage = Math.min(100, (weeklySpend / weeklyLimit) * 100);
    const isOverBudget = weeklySpend > weeklyLimit;

    const SettingItem = ({ icon: Icon, label, value, action }: any) => (
        <div className="flex justify-between items-center p-4 border-b border-slate-100/10 last:border-0">
            <div className="flex items-center">
                <div className="p-2 rounded-lg bg-indigo-500/10 mr-4 text-indigo-500">
                     <Icon className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{value}</p>
                </div>
            </div>
            {action && (
                <button onClick={action.action} className="text-indigo-500 font-bold text-xs px-3 py-1.5 bg-indigo-500/10 rounded-lg hover:bg-indigo-500/20 transition-colors">
                    {action.label || 'Edit'}
                </button>
            )}
        </div>
    );

    const OnboardingSelector = ({ label, options, selected, onSelect }: any) => (
        <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">{label}</h3>
            <div className="flex justify-between space-x-2">
                {options.map((option: string) => (
                    <button
                        key={option}
                        onClick={() => onSelect(option)}
                        className={`flex-1 py-3 rounded-xl border-2 font-semibold transition-all text-sm
                            ${selected === option 
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' 
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
                            }`}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <div className="p-4 pt-8 h-full overflow-y-auto pb-24 transition-colors duration-500 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white">
            {/* Header */}
            <div className="flex items-center mb-8">
                <button onClick={() => setView('dashboard')} className="p-2 rounded-full hover:bg-white/10 active:scale-95 transition-all mr-2">
                    <ArrowLeft className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                </button>
                <h1 className="text-2xl font-black">Settings</h1>
            </div>

            <h2 className="text-xs font-bold uppercase tracking-widest mb-3 ml-2 text-slate-500 dark:text-slate-400">Profile</h2>
            <GlassCard className="mb-8">
                <SettingItem icon={User} label="Display Name" value={profile?.name || 'Guest'} action={{ label: 'Edit', action: () => setIsEditing(true) }} />
                <SettingItem icon={Mail} label="Email Address" value={profile?.email || 'N/A'} />
                <SettingItem icon={Globe} label="Account ID" value={profile?.uid || 'Mock User'} />
            </GlassCard>

            <h2 className="text-xs font-bold uppercase tracking-widest mb-3 ml-2 text-slate-500 dark:text-slate-400">Weekly Budget</h2>
            <GlassCard className="p-6 mb-8 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                <div className="flex justify-between items-end mb-4 relative z-10">
                    <div>
                        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Total Spent</p>
                        <p className="text-3xl font-black flex items-center text-slate-900 dark:text-white">
                            <DollarSign className="w-6 h-6 text-indigo-500 mr-1" />
                            {weeklySpend.toFixed(2)}
                        </p>
                    </div>
                    <div className="text-right">
                         <span className={`inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide ${isOverBudget ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                            {profile?.budget} Plan
                        </span>
                         <p className="text-xs font-bold mt-1 text-slate-500 dark:text-slate-400">Limit: ${weeklyLimit}</p>
                    </div>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-black/5 dark:bg-white/5 rounded-full h-4 overflow-hidden relative backdrop-blur-sm border border-black/5 dark:border-white/5">
                    <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden ${isOverBudget ? 'bg-red-500' : 'bg-gradient-to-r from-emerald-400 to-emerald-600'}`}
                        style={{ width: `${spendPercentage}%` }}
                    >
                         <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
                    </div>
                </div>
                <p className={`text-[10px] font-bold mt-3 text-right ${isOverBudget ? 'text-red-500' : 'text-emerald-500'}`}>
                    {isOverBudget ? 'BUDGET EXCEEDED' : `${(weeklyLimit - weeklySpend).toFixed(2)} REMAINING`}
                </p>
            </GlassCard>

            <h2 className="text-xs font-bold uppercase tracking-widest mb-3 ml-2 text-slate-500 dark:text-slate-400">Configuration</h2>
            <GlassCard className="mb-8">
                <SettingItem icon={TrendingUp} label="Fitness Goal" value={profile?.goal || 'N/A'} action={{ label: 'Change', action: () => setIsEditing(true) }} />
                <SettingItem icon={Wallet} label="Budget Tier" value={profile?.budget || 'N/A'} action={{ label: 'Change', action: () => setIsEditing(true) }} />
                <SettingItem icon={Activity} label="Weight" value={`${profile?.weight || 'N/A'} kg`} />
                <SettingItem icon={Activity} label="Height" value={`${profile?.height || 'N/A'} cm`} />
            </GlassCard>

            <div className="space-y-3">
                <button onClick={logout} className="flex items-center justify-center w-full py-4 bg-red-500/10 text-red-500 font-bold rounded-2xl active:scale-95 transition-transform border border-red-500/20 hover:bg-red-500/20">
                    <LogOut className="w-5 h-5 mr-2" /> Sign Out
                </button>
                <button onClick={deleteAccount} className="flex items-center justify-center w-full py-2 text-xs font-medium hover:text-red-500 transition-colors text-slate-500 dark:text-slate-400">
                    <Trash2 className="w-3 h-3 mr-1" /> Delete Data & Account
                </button>
            </div>

            <Modal title="Edit Profile" onClose={() => setIsEditing(false)} isVisible={isEditing}>
                <InputField icon={User} label="Name" value={editData.name || ''} onChange={e => setEditData({...editData, name: e.target.value})} />
                <div className="mt-4">
                    <OnboardingSelector 
                        label="PRIMARY GOAL"
                        options={['Lose Weight', 'Muscle Gain', 'Maintenance']}
                        selected={editData.goal}
                        onSelect={(g: string) => setEditData({...editData, goal: g})}
                    />
                </div>
                <div className="mt-4">
                    <OnboardingSelector 
                        label="WEEKLY BUDGET"
                        options={['Low', 'Medium', 'High']}
                        selected={editData.budget}
                        onSelect={(b: string) => setEditData({...editData, budget: b})}
                    />
                </div>
                <div className="flex gap-4 mt-4">
                    <InputField label="Weight (kg)" type="number" value={editData.weight || 0} onChange={e => setEditData({...editData, weight: parseInt(e.target.value) || 0})} />
                    <InputField label="Height (cm)" type="number" value={editData.height || 0} onChange={e => setEditData({...editData, height: parseInt(e.target.value) || 0})} />
                </div>
                <button 
                    onClick={handleSave} 
                    className="w-full py-4 mt-6 bg-indigo-600 text-white font-bold rounded-xl shadow-xl shadow-indigo-200 active:scale-95 transition-all"
                >
                    <Check className="w-5 h-5 inline-block mr-2" /> Save Changes
                </button>
            </Modal>
        </div>
    );
};
