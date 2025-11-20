
import React from 'react';

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    style?: React.CSSProperties;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = "", onClick, style }) => (
    <div 
        onClick={onClick} 
        style={style}
        className={`relative overflow-hidden rounded-3xl backdrop-blur-xl bg-white/60 dark:bg-slate-800/60 border border-white/40 dark:border-slate-700/40 shadow-xl transition-all duration-300 ${onClick ? 'cursor-pointer hover:scale-[1.01] active:scale-[0.99]' : 'hover:scale-[1.01]'} ${className}`}
    >
        {children}
    </div>
);