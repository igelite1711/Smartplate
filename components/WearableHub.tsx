
import React, { useContext, useState } from 'react';
import { ArrowLeft, Watch, Activity, Moon, Heart, Zap, RefreshCw, Check, Smartphone } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { GlassCard } from './ui/GlassCard';
import { ConnectedDeviceBrand } from '../types';
import { PaywallModal } from './ui/PaywallModal';

export const WearableHub = ({ setView }: { setView: (v: string) => void }) => {
    const context = useContext(AppContext);
    if (!context) return null;
    const { connectedDevice, connectDevice, syncDevice, biometrics, isPro, upgradeToPro } = context;
    const [isSyncing, setIsSyncing] = useState(false);
    const [showPaywall, setShowPaywall] = useState(false);

    const handleConnect = async (brand: ConnectedDeviceBrand) => {
        if (!isPro) {
            setShowPaywall(true);
            return;
        }
        if (brand) connectDevice(brand);
    };

    const handleSync = async () => {
        setIsSyncing(true);
        await syncDevice();
        setIsSyncing(false);
    };

    const DeviceCard = ({ brand, name, colorClass }: { brand: ConnectedDeviceBrand, name: string, colorClass: string }) => {
        const isConnected = connectedDevice === brand;
        return (
            <GlassCard 
                onClick={() => handleConnect(brand)}
                className={`p-4 relative border-2 transition-all ${isConnected ? 'border-emerald-500 bg-emerald-500/10' : 'border-transparent hover:border-slate-200 dark:hover:border-slate-700'} ${colorClass}`}
            >
                {isConnected && <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-0.5"><Check className="w-3 h-3" /></div>}
                <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-white">{name}</span>
                    <Watch className="w-5 h-5 text-white/80" />
                </div>
                <p className="text-[10px] text-white/60 font-medium">
                    {isConnected ? 'Connected & Syncing' : 'Tap to Connect'}
                </p>
            </GlassCard>
        );
    };

    const MetricCard = ({ icon: Icon, label, value, unit, color }: any) => (
        <GlassCard className="p-4 flex items-center justify-between">
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                    {value} <span className="text-xs font-medium text-slate-400">{unit}</span>
                </p>
            </div>
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon className="w-5 h-5 text-white" />
            </div>
        </GlassCard>
    );

    return (
        <div className="h-full overflow-y-auto p-4 pt-8 pb-24">
            <PaywallModal 
                isVisible={showPaywall} 
                onClose={() => setShowPaywall(false)} 
                onUpgrade={() => { upgradeToPro(); setShowPaywall(false); }} 
            />
            
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <button onClick={() => setView('dashboard')} className="p-2 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 mr-2">
                        <ArrowLeft className="w-6 h-6 text-slate-800 dark:text-white" />
                    </button>
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center">
                        <Activity className="w-6 h-6 mr-2 text-indigo-500" /> Bio-Sync
                    </h1>
                </div>
                {connectedDevice && (
                    <button 
                        onClick={handleSync}
                        disabled={isSyncing} 
                        className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg active:scale-95 disabled:opacity-50"
                    >
                        <RefreshCw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
                    </button>
                )}
            </div>

            {/* Device Grid */}
            <h2 className="text-xs font-bold uppercase tracking-widest mb-3 ml-1 text-slate-500 dark:text-slate-400">Select Device</h2>
            <div className="grid grid-cols-2 gap-3 mb-8">
                <DeviceCard brand="oura" name="Oura Ring" colorClass="bg-gradient-to-br from-teal-500 to-emerald-600" />
                <DeviceCard brand="apple" name="Apple Watch" colorClass="bg-gradient-to-br from-slate-700 to-black" />
                <DeviceCard brand="whoop" name="Whoop" colorClass="bg-gradient-to-br from-stone-800 to-stone-900" />
                <DeviceCard brand="garmin" name="Garmin" colorClass="bg-gradient-to-br from-blue-600 to-cyan-600" />
            </div>

            {connectedDevice ? (
                <div className="animate-in slide-in-from-bottom fade-in duration-500">
                    <div className="flex items-center justify-between mb-3 ml-1">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Live Metrics</h2>
                        <span className="text-[10px] text-emerald-500 font-bold">
                            Last Sync: {new Date(biometrics.lastSync).toLocaleTimeString()}
                        </span>
                    </div>
                    
                    <div className="space-y-3">
                        <MetricCard icon={Moon} label="Sleep Score" value={biometrics.sleepScore} unit="/ 100" color="bg-indigo-500" />
                        <MetricCard icon={Heart} label="HRV (Stress)" value={biometrics.hrv} unit="ms" color="bg-rose-500" />
                        <MetricCard icon={Zap} label="Active Burn" value={biometrics.activeCalories} unit="kcal" color="bg-orange-500" />
                        <MetricCard icon={Activity} label="Steps" value={biometrics.steps.toLocaleString()} unit="" color="bg-blue-500" />
                    </div>

                    <GlassCard className="mt-6 p-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
                        <h3 className="font-bold text-indigo-500 mb-1 flex items-center"><Zap className="w-4 h-4 mr-1"/> AI Adjustment</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Based on your <strong>{biometrics.activeCalories} active calories</strong>, your daily target has been increased to support recovery.
                        </p>
                    </GlassCard>
                </div>
            ) : (
                <div className="text-center py-10 opacity-50">
                    <Smartphone className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                    <p className="text-sm font-bold">Connect a wearable to unlock<br/>Bio-Rhythm nutrition adjustments.</p>
                </div>
            )}
        </div>
    );
};
