
import React from 'react';
import { Check, X, Zap, Crown, Star } from 'lucide-react';
import { Modal } from './Modal';

interface PaywallModalProps {
    isVisible: boolean;
    onClose: () => void;
    onUpgrade: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({ isVisible, onClose, onUpgrade }) => {
    const features = [
        "God Mode Logging (Voice & Vision)",
        "AR Menu Decoder",
        "AI Chef & Pantry Generation",
        "Deep Somatic Insights",
        "Google Calendar Sync"
    ];

    return (
        <Modal title="" isVisible={isVisible} onClose={onClose}>
            <div className="text-center -mt-6">
                <div className="w-20 h-20 bg-gradient-to-tr from-amber-300 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl shadow-amber-500/20 animate-pulse">
                    <Crown className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Unlock FuelWheel <span className="text-amber-500">PRO</span></h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Stop logging manually. Let AI handle your biology.</p>

                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 mb-6 text-left border border-slate-100 dark:border-slate-700">
                    {features.map((feat, i) => (
                        <div key={i} className="flex items-center mb-3 last:mb-0">
                            <div className="p-1 bg-emerald-500/10 rounded-full mr-3">
                                <Check className="w-3 h-3 text-emerald-500" />
                            </div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{feat}</span>
                        </div>
                    ))}
                </div>

                <button 
                    onClick={onUpgrade}
                    className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-black rounded-2xl shadow-xl shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center group"
                >
                    <Zap className="w-5 h-5 mr-2 fill-white group-hover:scale-110 transition-transform" />
                    UPGRADE - $9.99/mo
                </button>
                <p className="text-[10px] text-slate-400 mt-3">Cancel anytime. 7-day free trial included.</p>
            </div>
        </Modal>
    );
};
