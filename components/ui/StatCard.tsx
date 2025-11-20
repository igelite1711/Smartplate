import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    icon: LucideIcon;
    value: string | number;
    unit: string;
    label: string;
    color: string;
}

export const StatCard: React.FC<StatCardProps> = ({ icon: Icon, value, unit, label, color }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-xl flex flex-col justify-between h-28 border border-slate-50 dark:border-slate-700 transition-all hover:scale-[1.02]">
        <Icon className={`w-6 h-6 ${color}`} />
        <div>
            <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label} <span className="font-bold">{unit}</span></p>
        </div>
    </div>
);