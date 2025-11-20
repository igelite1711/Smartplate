
import React, { useState, useContext } from 'react';
import { ArrowLeft, Calendar, Sun, ShoppingBag, ChefHat, Activity, Wallet, Star, Share2, ShoppingCart, Check, Copy, ExternalLink } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { Skeleton } from './ui/Skeleton';
import { DAYS } from '../constants';
import { GlassCard } from './ui/GlassCard';
import { Recipe } from '../types';
import { Modal } from './ui/Modal';

export const MealPlan = ({ setView }: { setView: (v: string) => void }) => {
    const context = useContext(AppContext);
    if (!context) return null;
    const { plan, profile, playSound, triggerHaptic, setAlerts } = context;
    const [selectedDay, setSelectedDay] = useState(new Date().getDay() === 0 ? 6 : new Date().getDay() - 1); // 0-6 (Mon-Sun)
    const [isGroceryOpen, setIsGroceryOpen] = useState(false);

    const addToGoogleCalendar = (meal: Recipe, dayOffset: number) => {
        triggerHaptic(10);
        playSound('pop');
        
        const date = new Date();
        const currentDayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1;
        const diff = dayOffset - currentDayIndex;
        date.setDate(date.getDate() + diff);
        
        // Set generic times based on meal type
        if (meal.type === 'Breakfast') date.setHours(8, 0, 0);
        if (meal.type === 'Lunch') date.setHours(13, 0, 0);
        if (meal.type === 'Dinner') date.setHours(19, 0, 0);
        if (meal.type === 'Snack') date.setHours(16, 0, 0);

        const start = date.toISOString().replace(/-|:|\.\d\d\d/g,"");
        const end = new Date(date.getTime() + 30*60000).toISOString().replace(/-|:|\.\d\d\d/g,"");
        
        const title = encodeURIComponent(`SmartPlate: ${meal.name}`);
        const details = encodeURIComponent(`Calories: ${meal.calories} | Protein: ${meal.protein}g\nIngredients: ${meal.ingredients.join(', ')}`);
        const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&sf=true&output=xml`;
        
        window.open(url, '_blank');
    };

    const handleFavorite = (mealName: string) => {
        playSound('success');
        triggerHaptic([10, 10]);
        setAlerts(prev => [...prev, { 
            id: Date.now(), 
            type: 'success', 
            msg: `Saved "${mealName}" to Favorites` 
        }]);
    };

    const getDailyIngredients = () => {
        const currentPlan = plan[selectedDay];
        if (!currentPlan) return [];
        // Flatten and dedup ingredients
        const allIngredients = currentPlan.meals.flatMap(m => m.ingredients);
        return [...new Set(allIngredients)];
    };

    const handleShop = (vendor: 'instacart' | 'amazon') => {
        const ingredients = getDailyIngredients();
        const listText = ingredients.join(', ');
        
        // Copy to clipboard first (as a convenience for "Express Search" features in apps)
        navigator.clipboard.writeText(listText);
        triggerHaptic(20);
        playSound('pop');
        setAlerts(prev => [...prev, { 
            id: Date.now(), 
            type: 'success', 
            msg: 'Ingredients copied! Opening store...' 
        }]);

        setTimeout(() => {
            if (vendor === 'instacart') {
                // Instacart doesn't allow direct cart population via URL without API partnership, 
                // so we search for the first few main items or open the store.
                // A robust fallback is searching for the combined string which often parses in their search engine.
                window.open(`https://www.instacart.com/store/search_v3/${encodeURIComponent(ingredients.slice(0,3).join(' '))}`, '_blank');
            } else {
                // Amazon Fresh Search
                window.open(`https://www.amazon.com/s?k=${encodeURIComponent(listText)}&i=amazonfresh`, '_blank');
            }
        }, 800);
    };

    if (!profile || plan.length === 0) {
        return (
            <div className="p-4 pt-8 h-full overflow-y-auto pb-24 transition-colors duration-500 bg-slate-50 dark:bg-slate-900">
                <div className="flex justify-between items-center mb-6">
                    <Skeleton className="h-8 w-32" />
                    <Skeleton className="h-10 w-10 rounded-full" />
                </div>
                <Skeleton className="h-24 w-full rounded-3xl mb-6" />
                <div className="flex space-x-2 mb-6 overflow-hidden">
                    {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10 w-16 rounded-2xl flex-shrink-0" />)}
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-40 w-full rounded-3xl" />
                    <Skeleton className="h-40 w-full rounded-3xl" />
                    <Skeleton className="h-40 w-full rounded-3xl" />
                </div>
            </div>
        );
    }
    
    const currentDayPlan = plan[selectedDay] || { day: 'Mon', meals: [] };
    const dailyIngredients = getDailyIngredients();
    
    return (
        <div className="p-4 pt-8 h-full overflow-y-auto pb-24 transition-colors duration-500 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <button onClick={() => setView('dashboard')} className="p-2 rounded-full hover:bg-white/10 active:scale-95 transition-all mr-2">
                        <ArrowLeft className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                    </button>
                    <h1 className="text-2xl font-black flex items-center">
                        Meal Plan
                    </h1>
                </div>
                <button 
                    onClick={() => setIsGroceryOpen(true)}
                    className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full hover:scale-105 transition-transform shadow-sm"
                    title="Order Groceries"
                >
                    <ShoppingCart className="w-5 h-5" />
                </button>
            </div>
            
            <GlassCard className="mb-6 p-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20 border-indigo-200/30 dark:border-indigo-700/30">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Current Goal</p>
                        <p className="text-lg font-bold">{profile.goal}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Weekly Budget</p>
                        <p className="text-lg font-bold">{profile.budget} Tier</p>
                    </div>
                </div>
            </GlassCard>

            {/* Day Selector */}
            <div className="flex overflow-x-auto py-2 mb-6 hide-scrollbar space-x-2">
                {DAYS.map((day, index) => (
                    <button
                        key={day}
                        onClick={() => { playSound('click'); setSelectedDay(index); }}
                        className={`px-4 py-3 rounded-2xl text-xs font-bold flex-shrink-0 transition-all duration-300 ${
                            selectedDay === index 
                            ? 'bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30 scale-105' 
                            : 'bg-white/10 dark:bg-white/5 border border-slate-200/20 dark:border-white/5 text-slate-500 dark:text-slate-400 hover:bg-white/20 dark:hover:bg-white/10'
                        }`}
                    >
                        {day}
                    </button>
                ))}
            </div>

            {/* Meal Details */}
            <div className="space-y-4">
                {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((mealType, mealIndex) => {
                    const meal = currentDayPlan.meals[mealIndex];
                    if (!meal) return null;
                    
                    const mealIcon = mealType === 'Breakfast' ? Sun : mealType === 'Lunch' ? ShoppingBag : mealType === 'Dinner' ? ChefHat : Activity;
                    const gradient = mealType === 'Breakfast' ? 'from-orange-400 to-amber-400' 
                                   : mealType === 'Lunch' ? 'from-blue-400 to-cyan-400'
                                   : mealType === 'Dinner' ? 'from-indigo-400 to-violet-400'
                                   : 'from-pink-400 to-rose-400';

                    return (
                        <GlassCard key={mealType} className="p-0 group">
                            {/* Header Strip */}
                            <div className={`h-2 w-full bg-gradient-to-r ${gradient} opacity-80`}></div>
                            
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center">
                                        <div className={`p-2 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md mr-3`}>
                                            {React.createElement(mealIcon, { className: 'w-5 h-5' })}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{mealType}</p>
                                            <h3 className="text-lg font-bold leading-tight">{meal.name}</h3>
                                        </div>
                                    </div>
                                    <div className="flex space-x-2">
                                        <button 
                                            onClick={() => addToGoogleCalendar(meal, selectedDay)}
                                            className="p-2 text-slate-300 hover:text-blue-400 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full"
                                            title="Add to Google Calendar"
                                        >
                                            <Calendar className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => handleFavorite(meal.name)}
                                            className="p-2 text-slate-300 hover:text-yellow-400 transition-colors hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-full"
                                            title="Save to Favorites"
                                        >
                                            <Star className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between bg-black/5 dark:bg-black/20 rounded-xl p-3 backdrop-blur-sm">
                                     <div className="text-center">
                                         <p className="text-[10px] font-bold text-slate-400">Calories</p>
                                         <p className="text-sm font-black">{meal.calories}</p>
                                     </div>
                                     <div className="w-px h-6 bg-slate-200/20"></div>
                                     <div className="text-center">
                                         <p className="text-[10px] font-bold text-emerald-500">Protein</p>
                                         <p className="text-sm font-black">{meal.protein}g</p>
                                     </div>
                                     <div className="w-px h-6 bg-slate-200/20"></div>
                                     <div className="text-center">
                                         <p className="text-[10px] font-bold text-blue-500">Carbs</p>
                                         <p className="text-sm font-black">{meal.carbs}g</p>
                                     </div>
                                     <div className="w-px h-6 bg-slate-200/20"></div>
                                     <div className="text-center">
                                         <p className="text-[10px] font-bold text-amber-500">Cost</p>
                                         <p className="text-sm font-black">${(meal.cost || 0).toFixed(2)}</p>
                                     </div>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {meal.tags.map(tag => (
                                        <span key={tag} className="px-2 py-1 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 dark:border-indigo-500/30 text-indigo-500 dark:text-indigo-300 text-[10px] font-bold rounded-md uppercase tracking-wide">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </GlassCard>
                    );
                })}
            </div>

            {/* Grocery Delivery Modal */}
            <Modal 
                title="Order Groceries" 
                isVisible={isGroceryOpen} 
                onClose={() => setIsGroceryOpen(false)}
            >
                <div className="space-y-6">
                    <div className="bg-indigo-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-indigo-100 dark:border-slate-700">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-800 dark:text-white flex items-center">
                                <ShoppingBag className="w-4 h-4 mr-2 text-indigo-500" />
                                Shopping List ({DAYS[selectedDay]})
                            </h3>
                            <span className="text-xs font-bold bg-white dark:bg-slate-700 px-2 py-1 rounded-md text-slate-500">
                                {dailyIngredients.length} Items
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            {dailyIngredients.join(', ')}
                        </p>
                    </div>

                    <div className="space-y-3">
                        <button 
                            onClick={() => handleShop('instacart')}
                            className="w-full py-4 bg-[#E04F16] hover:bg-[#D04510] text-white font-bold rounded-xl shadow-lg flex items-center justify-center transition-transform active:scale-95"
                        >
                            <span className="mr-2">🥕</span> Shop on Instacart
                            <ExternalLink className="w-4 h-4 ml-2 opacity-80" />
                        </button>
                        <button 
                            onClick={() => handleShop('amazon')}
                            className="w-full py-4 bg-[#007185] hover:bg-[#006175] text-white font-bold rounded-xl shadow-lg flex items-center justify-center transition-transform active:scale-95"
                        >
                            <span className="mr-2">🛒</span> Amazon Fresh
                            <ExternalLink className="w-4 h-4 ml-2 opacity-80" />
                        </button>
                        <p className="text-[10px] text-center text-slate-400 px-4">
                            Clicking a vendor will copy your ingredients to the clipboard and open their store for rapid ordering.
                        </p>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
