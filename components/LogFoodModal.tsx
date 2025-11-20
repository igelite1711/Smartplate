
import React, { useState, useContext, useRef, useEffect } from 'react';
import { Camera, Mic, Type, Check, Upload, Sparkles, DollarSign, ScanLine, X } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { Modal } from './ui/Modal';
import { InputField } from './ui/InputField';
import { PaywallModal } from './ui/PaywallModal';

export const LogFoodModal = () => {
    const context = useContext(AppContext);
    if (!context) return null;
    
    const { quickAddOpen, setQuickAddOpen, logFood, analyzeImage, triggerHaptic, playSound, isPro, upgradeToPro } = context;
    const [name, setName] = useState('');
    const [calories, setCalories] = useState<number | string>(0);
    const [protein, setProtein] = useState<number | string>(0);
    const [carbs, setCarbs] = useState<number | string>(0);
    const [fats, setFats] = useState<number | string>(0);
    const [cost, setCost] = useState<number | string>(0);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [showPaywall, setShowPaywall] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleLog = () => {
        if (!name || !calories) return;
        triggerHaptic(10);
        playSound('success');
        logFood({
            name, 
            calories: parseInt(calories as string),
            protein: parseInt(protein as string) || 0,
            carbs: parseInt(carbs as string) || 0,
            fats: parseInt(fats as string) || 0,
            cost: parseFloat(cost as string) || 0,
        });
        resetForm();
    };
    
    const resetForm = () => {
        setQuickAddOpen(false);
        setName(''); setCalories(0); setProtein(0); setCarbs(0); setFats(0); setCost(0);
        setIsAnalyzing(false);
        setIsListening(false);
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isPro) {
            setShowPaywall(true);
            return;
        }
        
        const file = e.target.files?.[0];
        if (!file) return;

        setIsAnalyzing(true);
        triggerHaptic(20);
        playSound('swoosh');
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64 = reader.result as string;
            const result = await analyzeImage(base64);
            
            if (result) {
                setName(result.name || '');
                setCalories(result.calories || 0);
                setProtein(result.protein || 0);
                setCarbs(result.carbs || 0);
                setFats(result.fats || 0);
                setCost(3.50); 
                triggerHaptic([50, 50]);
                playSound('success');
            }
            setIsAnalyzing(false);
        };
        reader.readAsDataURL(file);
    };

    const toggleVoice = () => {
        if (!isPro) {
            setShowPaywall(true);
            return;
        }

        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice not supported in this browser.");
            return;
        }
        if (isListening) {
            setIsListening(false);
            return;
        }

        setIsListening(true);
        triggerHaptic(20);
        playSound('pop');
        
        // @ts-ignore
        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setName(transcript);
            setIsListening(false);
            triggerHaptic(50);
            playSound('success');
        };

        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);
        recognition.start();
    };

    if (!quickAddOpen) return (
         <PaywallModal 
            isVisible={showPaywall} 
            onClose={() => setShowPaywall(false)} 
            onUpgrade={() => { upgradeToPro(); setShowPaywall(false); }} 
        />
    );

    // God Mode Overlay
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-6 animate-in fade-in duration-300">
            <PaywallModal 
                isVisible={showPaywall} 
                onClose={() => setShowPaywall(false)} 
                onUpgrade={() => { upgradeToPro(); setShowPaywall(false); }} 
            />
            <div className="w-full max-w-md relative">
                <button onClick={resetForm} className="absolute -top-12 right-0 p-2 bg-white/10 rounded-full text-white hover:bg-white/20">
                    <X className="w-6 h-6" />
                </button>

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-black text-white tracking-tight">God Mode Log</h2>
                    <p className="text-slate-400">Voice, Vision, or Text. All at once.</p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                     {/* Vision Trigger */}
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="h-32 bg-indigo-600/20 border border-indigo-500/50 rounded-3xl flex flex-col items-center justify-center text-indigo-400 hover:bg-indigo-600/30 active:scale-95 transition-all cursor-pointer relative overflow-hidden group"
                    >
                         {isAnalyzing && <div className="absolute inset-0 bg-indigo-600/50 animate-pulse"></div>}
                        <Camera className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                        <span className="font-bold">AI Vision</span>
                        {!isPro && <span className="absolute top-2 right-2 text-[9px] bg-amber-500 text-white px-1.5 rounded font-black">PRO</span>}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange}/>
                    </div>

                    {/* Voice Trigger */}
                    <div 
                        onClick={toggleVoice}
                        className={`h-32 border rounded-3xl flex flex-col items-center justify-center active:scale-95 transition-all cursor-pointer relative group
                            ${isListening 
                                ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse' 
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}`}
                    >
                        <Mic className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                        <span className="font-bold">{isListening ? 'Listening...' : 'Voice'}</span>
                        {!isPro && <span className="absolute top-2 right-2 text-[9px] bg-amber-500 text-white px-1.5 rounded font-black">PRO</span>}
                    </div>
                </div>

                {/* Unified Input */}
                <div className="space-y-4 bg-white/5 p-6 rounded-3xl border border-white/10">
                     <InputField icon={Type} placeholder="What did you eat?" value={name} onChange={e => setName(e.target.value)} />
                     <div className="flex space-x-3">
                        <InputField label="Kcal" type="number" value={calories} onChange={e => setCalories(e.target.value)} />
                        <InputField label="Prot (g)" type="number" value={protein} onChange={e => setProtein(e.target.value)} />
                     </div>
                     <button 
                        onClick={handleLog} 
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl shadow-lg shadow-indigo-500/50 active:scale-95 transition-all"
                    >
                        LOG ENTRY
                    </button>
                </div>
            </div>
        </div>
    );
};
