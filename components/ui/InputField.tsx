import React from 'react';
import { LucideIcon } from 'lucide-react';

interface InputFieldProps {
    icon?: LucideIcon;
    label?: string;
    type?: string;
    placeholder?: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    disabled?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({ icon: Icon, label, type = 'text', placeholder, value, onChange, disabled }) => (
    <div className="flex-1">
        {label && <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">{label}</label>}
        <div className="relative group">
            {Icon && <Icon className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />}
            <input 
                type={type} 
                placeholder={placeholder} 
                className={`w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3.5 ${Icon ? 'pl-12' : 'pl-4'} pr-4 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 dark:focus:ring-indigo-900/30 transition-all text-slate-700 dark:text-slate-200 placeholder:text-slate-400 disabled:opacity-70`}
                value={value}
                onChange={onChange}
                disabled={disabled}
            />
        </div>
    </div>
);