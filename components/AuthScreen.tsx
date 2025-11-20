import React, { useState, useContext } from 'react';
import { ChefHat, User, Mail, Lock } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { InputField } from './ui/InputField';
import { UserProfile } from '../types';

const OnboardingSelector = ({ label, options, selected, onSelect }: { label: string, options: string[], selected: string, onSelect: (val: string) => void }) => (
    <div>
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">{label}</h3>
        <div className="flex justify-between space-x-2">
            {options.map(option => (
                <button
                    key={option}
                    onClick={() => onSelect(option)}
                    className={`flex-1 py-3 rounded-xl border-2 font-semibold transition-all text-sm
                        ${selected === option 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'
                        }`}
                >
                    {option}
                </button>
            ))}
        </div>
    </div>
);

export const AuthScreen: React.FC = () => {
    const context = useContext(AppContext);
    if (!context) return null;
    
    const { authOpen, setAuthOpen, saveProfile, isAuthReady, profile } = context;
    const [form, setForm] = useState({ email: 'user@smartplate.com', password: 'password123', name: '' }); 
    const [onboardingData, setOnboardingData] = useState({ goal: 'Lose Weight', budget: 'Medium', weight: 80, height: 175 });
    const [errorMsg, setErrorMsg] = useState('');

    if (!isAuthReady) {
        return <LoadingSpinner text="Connecting to SmartPlate Cloud..." />;
    }
    
    if (profile && authOpen !== 'onboarding') {
        return null; 
    }

    const handleAuth = async () => {
        setErrorMsg('');
        if (authOpen === 'login') {
            // Mock successful login logic if not fully handled by Firebase UI flow
            const mockUser: Partial<UserProfile> = {
                name: 'Alex Pro',
                email: form.email,
                goal: 'Muscle Gain',
                budget: 'High',
                targets: { calories: 2800, protein: 180, fats: 70, carbs: 250 },
                weight: 85, height: 180
            };
            await saveProfile(mockUser);
            setAuthOpen('dashboard'); 
        } else if (authOpen === 'signup') {
            if (!form.name || !form.email || !form.password) {
                setErrorMsg('Please fill in all fields.');
                return;
            }
            setAuthOpen('onboarding');
        } else if (authOpen === 'onboarding') {
            const targets = {
                calories: onboardingData.goal.includes('Lose') ? 2000 : onboardingData.goal.includes('Muscle') ? 2800 : 2300,
                protein: onboardingData.goal.includes('Lose') ? 140 : 180,
                fats: onboardingData.goal.includes('Lose') ? 60 : 80,
                carbs: onboardingData.goal.includes('Lose') ? 180 : 250
            };
            const newUser: Partial<UserProfile> = { 
                name: form.name || 'Guest', 
                email: form.email,
                goal: onboardingData.goal,
                budget: onboardingData.budget,
                weight: onboardingData.weight,
                height: onboardingData.height,
                targets 
            };
            await saveProfile(newUser);
            setAuthOpen('dashboard');
        }
    };

    if (authOpen === 'onboarding') {
        return (
            <div className="fixed inset-0 h-full flex flex-col p-8 bg-slate-50 dark:bg-slate-900 z-50 animate-in fade-in slide-in-from-right duration-500">
                <div className="flex-1 flex flex-col justify-center">
                    <div className="mb-10 text-center">
                        <ChefHat className="w-16 h-16 text-indigo-600 mx-auto mb-4 p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl" />
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Personalize AI</h2>
                        <p className="text-slate-500 dark:text-slate-400">Just a few more steps, {form.name.split(' ')[0] || 'friend'}</p>
                    </div>
                    
                    <div className="space-y-6">
                        <OnboardingSelector 
                            label="PRIMARY GOAL"
                            options={['Lose Weight', 'Muscle Gain', 'Maintenance']}
                            selected={onboardingData.goal}
                            onSelect={g => setOnboardingData({...onboardingData, goal: g})}
                        />
                        <OnboardingSelector 
                            label="WEEKLY BUDGET"
                            options={['Low', 'Medium', 'High']}
                            selected={onboardingData.budget}
                            onSelect={b => setOnboardingData({...onboardingData, budget: b})}
                        />
                        <div className="flex gap-4">
                           <InputField label="Weight (kg)" type="number" value={onboardingData.weight} onChange={e => setOnboardingData({...onboardingData, weight: parseInt(e.target.value) || 0})} />
                           <InputField label="Height (cm)" type="number" value={onboardingData.height} onChange={e => setOnboardingData({...onboardingData, height: parseInt(e.target.value) || 0})} />
                        </div>
                    </div>
                </div>
                {errorMsg && <p className="text-red-500 text-center mb-4">{errorMsg}</p>}
                <button 
                    disabled={!onboardingData.goal || !onboardingData.budget || !onboardingData.weight || !onboardingData.height} 
                    onClick={handleAuth} 
                    className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-xl shadow-indigo-200 disabled:opacity-50 active:scale-95 transition-all"
                >
                    Finish Setup & Start Pro
                </button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 h-full flex flex-col p-8 bg-white dark:bg-slate-900 relative overflow-hidden z-50 transition-colors duration-500">
            <div className="flex-1 flex flex-col justify-center z-10">
                <div className="mb-12">
                    <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 mb-6">
                        <ChefHat className="text-white w-8 h-8" />
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2">SmartPlate Pro</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-lg">AI-Powered Nutrition OS</p>
                </div>

                <div className="space-y-4">
                    {authOpen === 'signup' && (
                        <InputField icon={User} placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                    )}
                    <InputField icon={Mail} placeholder="Email (Mock)" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                    <InputField icon={Lock} placeholder="Password (Mock)" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                    
                    {errorMsg && <p className="text-red-500 text-center text-sm">{errorMsg}</p>}
                    <button onClick={handleAuth} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all">
                        {authOpen === 'login' ? 'Sign In' : 'Create Account'}
                    </button>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                        {authOpen === 'login' ? "Don't have an account? " : "Already have an account? "}
                        <button onClick={() => setAuthOpen(authOpen === 'login' ? 'signup' : 'login')} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline active:scale-95 transition-transform">
                            {authOpen === 'login' ? 'Sign Up' : 'Log In'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};