
import React, { useState, useRef, useContext } from 'react';
import { Camera, ScanLine, Check, X, AlertCircle, ArrowLeft, Info, MapPin } from 'lucide-react';
import { analyzeMenu } from '../services/gemini';
import { MenuAnalysisItem } from '../types';
import { GlassCard } from './ui/GlassCard';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { AppContext } from '../context/AppContext';

export const MenuScanner = ({ setView }: { setView: (v: string) => void }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [results, setResults] = useState<MenuAnalysisItem[]>([]);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { triggerHaptic, playSound } = useContext(AppContext)!;

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (ev) => {
                const base64 = ev.target?.result as string;
                setImagePreview(base64);
                setIsScanning(true);
                triggerHaptic(10);
                playSound('swoosh');
                const data = await analyzeMenu(base64);
                setResults(data);
                setIsScanning(false);
                triggerHaptic([50, 50]);
                playSound('success');
            };
            reader.readAsDataURL(file);
        }
    };

    const findNearbyHealthy = () => {
        window.open('https://www.google.com/maps/search/healthy+restaurants+near+me', '_blank');
    };

    return (
        <div className="h-full overflow-y-auto p-4 pt-8 pb-24">
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <button onClick={() => setView('dashboard')} className="p-2 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 mr-2">
                        <ArrowLeft className="w-6 h-6 text-slate-800 dark:text-white" />
                    </button>
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center">
                        <ScanLine className="w-6 h-6 mr-2 text-indigo-500" /> Menu Decoder
                    </h1>
                </div>
                <button onClick={findNearbyHealthy} className="p-2 rounded-full bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20" title="Find Healthy Spots">
                    <MapPin className="w-6 h-6" />
                </button>
            </div>

            {!imagePreview ? (
                <div className="flex flex-col items-center justify-center h-[60vh]">
                    <GlassCard className="p-8 flex flex-col items-center text-center" onClick={() => fileInputRef.current?.click()}>
                        <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4 animate-pulse">
                            <Camera className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-slate-800 dark:text-white">Scan a Menu</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                            Point your camera at a physical menu. AI will highlight the best choices for your goals.
                        </p>
                    </GlassCard>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFile} />
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="relative rounded-2xl overflow-hidden shadow-xl h-48">
                        <img src={imagePreview} className="w-full h-full object-cover opacity-60 blur-sm" alt="Menu" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <p className="bg-black/50 text-white px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md border border-white/20">
                                {isScanning ? 'Analyzing choices...' : 'Scan Complete'}
                            </p>
                        </div>
                    </div>

                    {isScanning ? (
                        <div className="space-y-3">
                            <LoadingSpinner text="Decoding Menu..." />
                        </div>
                    ) : (
                        <div className="space-y-3 animate-in slide-in-from-bottom fade-in duration-500">
                            {results.map((item, i) => {
                                const isBest = item.tag === 'Best Choice';
                                const isBad = item.tag === 'High Sodium' || item.tag === 'Indulgence';
                                return (
                                    <GlassCard key={i} className={`p-4 border-l-4 ${isBest ? 'border-l-emerald-500' : isBad ? 'border-l-red-500' : 'border-l-blue-500'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-lg text-slate-800 dark:text-white">{item.name}</h3>
                                            <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${
                                                isBest ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' :
                                                isBad ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' :
                                                'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                                            }`}>
                                                {item.tag}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-3">"{item.reason}"</p>
                                        <div className="flex items-center space-x-4 text-xs font-bold text-slate-600 dark:text-slate-300">
                                            <span>🔥 {item.calories} kcal</span>
                                            <span>💪 {item.protein}g Protein</span>
                                        </div>
                                    </GlassCard>
                                )
                            })}
                             <button onClick={() => { setImagePreview(null); setResults([]); }} className="w-full py-3 bg-slate-800 dark:bg-white dark:text-slate-900 text-white font-bold rounded-xl mt-4">
                                Scan Another
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
