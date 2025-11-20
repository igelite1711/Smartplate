
import React, { useState, useContext, useEffect } from 'react';
import { Activity, ChefHat, Sparkles, Settings, Brain, ShoppingBag, ScanLine } from 'lucide-react';
import { AppContext, AppProvider } from './context/AppContext';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import { AICoachChat } from './components/AICoachChat';
import { MealPlan } from './components/MealPlan';
import { SettingsScreen } from './components/SettingsScreen';
import { LogFoodModal } from './components/LogFoodModal';
import { InsightsView } from './components/InsightsView';
import { MenuScanner } from './components/MenuScanner';
import { PantryView } from './components/PantryView';
import { WearableHub } from './components/WearableHub';

const NavItem = ({ icon: Icon, label, active, onClick }: any) => (
    <button 
        onClick={onClick} 
        className={`flex flex-col items-center p-2 rounded-xl transition-all ${active ? 'text-indigo-600 dark:text-indigo-400 scale-110' : 'text-slate-400 dark:text-slate-500 hover:text-indigo-400 dark:hover:text-indigo-300'}`}
    >
        <Icon className="w-6 h-6" />
        <span className="text-[10px] font-semibold mt-1">{label}</span>
    </button>
);

const MainContent = () => {
    const context = useContext(AppContext);
    if (!context) return null;

    const { profile, isAuthReady, circadianTheme, triggerHaptic } = context;
    const [view, setView] = useState('dashboard');

    useEffect(() => {
        if (profile && isAuthReady) {
            setView('dashboard');
        } else if (!profile && isAuthReady) {
            setView('auth');
        }
    }, [profile, isAuthReady]);

    const handleNav = (v: string) => {
        setView(v);
        triggerHaptic(10);
    };

    if (!isAuthReady) {
        return <LoadingSpinner text="Connecting to SmartPlate..." />;
    }

    if (!profile || view === 'auth') {
        return <AuthScreen />;
    }

    // Circadian Background Logic
    const getBackground = () => {
        switch(circadianTheme) {
            case 'morning': return 'bg-gradient-to-br from-blue-50 via-indigo-50 to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950';
            case 'afternoon': return 'bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950';
            case 'evening': return 'bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-indigo-950 dark:to-purple-950';
            case 'night': return 'bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 dark:from-black dark:via-slate-950 dark:to-slate-900';
            default: return 'bg-slate-50 dark:bg-slate-900';
        }
    };

    return (
        <div className={`h-full w-full max-w-md mx-auto shadow-2xl relative font-inter overflow-hidden transition-all duration-1000 ${getBackground()}`}>
            <div className="h-full animate-in fade-in duration-500">
                {view === 'dashboard' && <Dashboard setView={handleNav} />}
                {view === 'coach' && <AICoachChat setView={handleNav} />}
                {view === 'plan' && <MealPlan setView={handleNav} />}
                {view === 'insights' && <InsightsView setView={handleNav} />}
                {view === 'settings' && <SettingsScreen setView={handleNav} />}
                {view === 'menu' && <MenuScanner setView={handleNav} />}
                {view === 'pantry' && <PantryView setView={handleNav} />}
                {view === 'wearables' && <WearableHub setView={handleNav} />}
            </div>

            <LogFoodModal />

            {/* Bottom Navigation */}
            <nav className="absolute bottom-0 left-0 right-0 max-w-md mx-auto h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-white/20 dark:border-white/5 shadow-2xl z-30 flex justify-around items-center rounded-t-2xl px-2">
                <NavItem icon={Activity} label="Today" active={view === 'dashboard'} onClick={() => handleNav('dashboard')} />
                <NavItem icon={ChefHat} label="Plan" active={view === 'plan'} onClick={() => handleNav('plan')} />
                <NavItem icon={Brain} label="Insights" active={view === 'insights'} onClick={() => handleNav('insights')} />
                <NavItem icon={Sparkles} label="Coach" active={view === 'coach'} onClick={() => handleNav('coach')} />
                <NavItem icon={Settings} label="Settings" active={view === 'settings'} onClick={() => handleNav('settings')} />
            </nav>
        </div>
    );
};

const App = () => (
    <div className="min-h-screen bg-black flex justify-center items-center p-4 sm:p-8">
        <div className="w-full max-w-md h-[850px] rounded-[3rem] overflow-hidden border-[8px] border-slate-800 shadow-2xl relative bg-black">
            {/* Dynamic Notch/Island simulation */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-7 bg-black rounded-b-3xl z-50 flex items-center justify-center">
                <div className="w-16 h-1 bg-slate-800 rounded-full"></div>
            </div>
            <AppProvider>
                <MainContent />
            </AppProvider>
        </div>
    </div>
);

export default App;
