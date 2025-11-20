
import React, { useContext, useRef, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { ArrowLeft, ShoppingBag, Plus, Trash2, Scan, Clock, ChefHat, Sparkles, Check, Zap, Coffee, Star, Share } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { Skeleton } from './ui/Skeleton';
import { GeneratedRecipe } from '../types';

export const PantryView = ({ setView }: { setView: (v: string) => void }) => {
    const { pantry, removeFromPantry, scanReceipt, triggerHaptic, playSound, generateChefRecipe } = useContext(AppContext)!;
    const [isScanning, setIsScanning] = useState(false);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [selectedMood, setSelectedMood] = useState('Balanced');
    const [isGenerating, setIsGenerating] = useState(false);
    const [chefRecipe, setChefRecipe] = useState<GeneratedRecipe | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const handleScan = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (ev) => {
                setIsScanning(true);
                playSound('swoosh');
                await scanReceipt(ev.target?.result as string);
                setIsScanning(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const toggleSelection = (name: string) => {
        if (selectedItems.includes(name)) {
            setSelectedItems(prev => prev.filter(i => i !== name));
            playSound('click');
        } else {
            setSelectedItems(prev => [...prev, name]);
            playSound('pop');
        }
    };

    const handleChefMode = async () => {
        if (selectedItems.length === 0) return;
        setIsGenerating(true);
        playSound('swoosh');
        const recipe = await generateChefRecipe(selectedItems, selectedMood);
        setChefRecipe(recipe);
        setIsGenerating(false);
        if(recipe) playSound('success');
    };

    const exportToTasks = () => {
        // Generates a text list and invokes the native share sheet (which includes Keep/Tasks on Android/iOS)
        const itemsToBuy = pantry.filter(p => p.quantity === '0' || p.expiresInDays < 2).map(p => p.name).join('\n- ');
        const text = `Shopping List (SmartPlate):\n- ${itemsToBuy || 'No low stock items'}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'SmartPlate Shopping List',
                text: text
            }).catch(console.error);
        } else {
            // Fallback copy to clipboard
            navigator.clipboard.writeText(text);
            alert("Shopping list copied to clipboard!");
        }
        playSound('click');
    };

    if (chefRecipe) {
        return (
            <div className="h-full overflow-y-auto p-4 pt-8 pb-24">
                <div className="flex items-center mb-6">
                    <button onClick={() => setChefRecipe(null)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 mr-2">
                        <ArrowLeft className="w-6 h-6 text-slate-800 dark:text-white" />
                    </button>
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center">
                        <ChefHat className="w-6 h-6 mr-2 text-indigo-500" /> Chef Result
                    </h1>
                </div>
                <GlassCard className="p-5">
                    <div className="flex justify-between items-start mb-2">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{chefRecipe.name}</h2>
                        <span className="text-[10px] uppercase font-black bg-indigo-500/10 text-indigo-500 px-2 py-1 rounded">
                            {chefRecipe.effort || 'Auto'}
                        </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 mb-4 italic">{chefRecipe.description}</p>
                    
                    <div className="flex space-x-4 mb-4 text-sm font-bold">
                        <span className="text-orange-500">{chefRecipe.calories} kcal</span>
                        <span className="text-emerald-500">{chefRecipe.protein}g Protein</span>
                        <span className="text-slate-500">{chefRecipe.prepTime}</span>
                    </div>

                    <h3 className="font-bold uppercase text-xs tracking-wider mb-2 text-slate-400">Ingredients</h3>
                    <ul className="list-disc list-inside mb-4 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                        {chefRecipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
                    </ul>

                    <h3 className="font-bold uppercase text-xs tracking-wider mb-2 text-slate-400">Instructions</h3>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {chefRecipe.steps.map((step, i) => <li key={i}>{step}</li>)}
                    </ol>
                </GlassCard>
            </div>
        )
    }

    return (
        <div className="h-full overflow-y-auto p-4 pt-8 pb-24">
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <button onClick={() => setView('dashboard')} className="p-2 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 mr-2">
                        <ArrowLeft className="w-6 h-6 text-slate-800 dark:text-white" />
                    </button>
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center">
                        Virtual Pantry
                    </h1>
                </div>
                <div className="flex space-x-2">
                    <button onClick={exportToTasks} className="p-2 bg-white/10 text-slate-800 dark:text-white rounded-xl shadow-sm active:scale-95 flex items-center" title="Export to Google Tasks">
                        <Share className="w-5 h-5" />
                    </button>
                    <button onClick={() => fileRef.current?.click()} className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg active:scale-95 flex items-center">
                        <Scan className="w-5 h-5 mr-1" /> Scan
                    </button>
                </div>
                <input type="file" ref={fileRef} className="hidden" onChange={handleScan} accept="image/*" />
            </div>

            {/* Chef Mode Configuration */}
            {selectedItems.length > 0 && (
                <div className="fixed bottom-24 left-4 right-4 z-40 animate-in slide-in-from-bottom fade-in space-y-3">
                    {/* Mood Selector */}
                    <div className="flex bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-1 rounded-xl border border-white/20 dark:border-slate-700 shadow-xl">
                        <button 
                            onClick={() => setSelectedMood('Quick')} 
                            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center ${selectedMood === 'Quick' ? 'bg-indigo-500 text-white' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <Zap className="w-3 h-3 mr-1" /> Quick
                        </button>
                        <button 
                            onClick={() => setSelectedMood('Comfort')} 
                            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center ${selectedMood === 'Comfort' ? 'bg-orange-500 text-white' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <Coffee className="w-3 h-3 mr-1" /> Comfort
                        </button>
                        <button 
                            onClick={() => setSelectedMood('Fancy')} 
                            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center ${selectedMood === 'Fancy' ? 'bg-purple-500 text-white' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <Star className="w-3 h-3 mr-1" /> Fancy
                        </button>
                    </div>

                    <button 
                        onClick={handleChefMode}
                        disabled={isGenerating}
                        className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black rounded-2xl shadow-2xl flex items-center justify-center active:scale-95 transition-transform border border-white/20"
                    >
                        {isGenerating ? <Sparkles className="w-5 h-5 animate-spin mr-2" /> : <ChefHat className="w-5 h-5 mr-2" />}
                        {isGenerating ? 'Inventing Recipe...' : `Cook with ${selectedItems.length} Items`}
                    </button>
                </div>
            )}

            {isScanning && (
                <div className="mb-6">
                    <Skeleton className="h-24 w-full mb-2" />
                    <p className="text-center text-xs font-bold text-indigo-500 animate-pulse">AI analyzing receipt...</p>
                </div>
            )}

            {pantry.length === 0 ? (
                <div className="text-center mt-20 opacity-50">
                    <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                    <p className="text-lg font-bold text-slate-600 dark:text-slate-300">Pantry is Empty</p>
                    <p className="text-sm text-slate-400">Scan a receipt or add items manually.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-3 mb-32">
                    {pantry.map(item => {
                        const isSelected = selectedItems.includes(item.name);
                        return (
                            <GlassCard 
                                key={item.id} 
                                onClick={() => toggleSelection(item.name)}
                                className={`p-3 flex flex-col justify-between relative group cursor-pointer border-2 transition-all ${isSelected ? 'border-indigo-500 bg-indigo-500/10' : 'border-transparent'}`}
                            >
                                {isSelected && <div className="absolute top-2 right-2 bg-indigo-500 text-white rounded-full p-0.5"><Check className="w-3 h-3" /></div>}
                                <div>
                                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{item.category}</span>
                                    <h3 className="font-bold text-slate-800 dark:text-white leading-tight">{item.name}</h3>
                                    <p className="text-xs text-indigo-500 font-medium mt-1">{item.quantity}</p>
                                </div>
                                <div className="flex items-center justify-between mt-3 border-t border-black/5 dark:border-white/5 pt-2">
                                    <div className={`text-[10px] font-bold flex items-center ${item.expiresInDays < 3 ? 'text-red-500' : 'text-emerald-500'}`}>
                                        <Clock className="w-3 h-3 mr-1" /> {item.expiresInDays}d
                                    </div>
                                    <button onClick={(e) => { e.stopPropagation(); removeFromPantry(item.id); }} className="text-slate-300 hover:text-red-500 transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </GlassCard>
                        )
                    })}
                </div>
            )}
        </div>
    );
};
