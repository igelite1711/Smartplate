
import React, { useState, useRef, useEffect, useContext } from 'react';
import { ArrowLeft, Sparkles, RefreshCw, Send, Bot, Zap } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { fetchGeminiResponse } from '../services/gemini';
import { ChatMessage } from '../types';
import { GlassCard } from './ui/GlassCard';

const QUICK_PROMPTS = [
    "Analyze my today's logs",
    "Suggest a healthy dinner",
    "Why is my energy low?",
    "Am I hitting my protein goal?"
];

export const AICoachChat = ({ setView }: { setView: (v: string) => void }) => {
    const context = useContext(AppContext);
    if (!context) return null;
    const { profile, logs, somaticLogs, totals, streak, water } = context;

    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'ai', text: `Hi **${profile?.name.split(' ')[0] || 'friend'}**! I'm your SmartPlate Coach. I've analyzed your goal of **${profile?.goal}**. How can I help you optimize your nutrition today?`, sources: [] },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return;

        setMessages(prev => [...prev, { role: 'user', text: text, sources: [] }]);
        setInput('');
        setIsLoading(true);

        const response = await fetchGeminiResponse(text, { 
            profile, 
            recentLogs: logs,
            somaticLogs, // Pass feeling/mood logs
            totals,
            streak,
            water
        });
        
        setMessages(prev => [...prev, { role: 'ai', text: response.text, sources: response.sources }]);
        setIsLoading(false);
    };

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    return (
        <div className="flex flex-col h-full transition-colors duration-500 bg-slate-50 dark:bg-slate-900 relative z-40">
            {/* Glass Header */}
            <div className="absolute top-0 left-0 right-0 z-20 p-4 backdrop-blur-md bg-white/70 dark:bg-slate-900/80 border-b border-white/20 dark:border-white/10">
                <div className="flex items-center justify-between">
                     <button onClick={() => setView('dashboard')} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-transform">
                        <ArrowLeft className="w-6 h-6 text-slate-700 dark:text-white" />
                    </button>
                    <div className="flex flex-col items-center">
                        <h1 className="text-sm font-black text-slate-800 dark:text-white tracking-wide">SMARTPLATE COACH</h1>
                        <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Online</span>
                        </div>
                    </div>
                    <div className="w-10"></div> {/* Spacer */}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 pt-24 space-y-6 pb-48">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 fade-in duration-500`}>
                        <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-2' : 'order-2'}`}>
                             {msg.role === 'ai' && (
                                 <div className="flex items-center mb-1 ml-1">
                                     <Bot className="w-3 h-3 text-indigo-500 mr-1" />
                                     <span className="text-[10px] font-bold text-slate-400">AI COACH</span>
                                 </div>
                             )}
                            <div className={`p-4 rounded-2xl shadow-sm backdrop-blur-sm ${
                                msg.role === 'user' 
                                ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-tr-none' 
                                : 'bg-white/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-white/50 dark:border-slate-700'
                            }`}>
                                <div 
                                    className="text-sm leading-relaxed"
                                    dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} 
                                />
                                
                                {msg.sources && msg.sources.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-black/10 dark:border-white/10 text-xs opacity-80">
                                        <p className="font-bold mb-1 flex items-center"><Sparkles className="w-3 h-3 mr-1" /> Sources</p>
                                        <ul className="space-y-1">
                                            {msg.sources.map((s, i) => (
                                                <li key={i}><a href={s.uri} target="_blank" rel="noopener noreferrer" className="underline hover:text-indigo-200 truncate block">{s.title || 'Web Source'}</a></li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start animate-in fade-in">
                        <div className="p-4 bg-white/80 dark:bg-slate-800/80 rounded-2xl rounded-tl-none border border-white/50 dark:border-slate-700 shadow-sm">
                           <div className="flex space-x-1.5">
                               <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                               <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-100"></span>
                               <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Floating Input Area */}
            <div className="absolute bottom-0 left-0 right-0 z-50 flex flex-col transition-all duration-500 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-slate-900 dark:via-slate-900/95">
                
                {/* Quick Prompts */}
                <div className="flex overflow-x-auto px-4 pb-2 space-x-2 hide-scrollbar mask-linear">
                    {QUICK_PROMPTS.map((prompt, i) => (
                        <button
                            key={i}
                            onClick={() => sendMessage(prompt)}
                            disabled={isLoading}
                            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95 bg-white/80 dark:bg-slate-800 border-indigo-100 dark:border-slate-700 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-700 shadow-sm"
                        >
                            <Zap className="w-3 h-3 inline mr-1 -mt-0.5" />
                            {prompt}
                        </button>
                    ))}
                </div>

                {/* Input Field */}
                <div className="p-4 pb-6">
                    <form onSubmit={handleSend} className="max-w-md mx-auto relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask your coach..."
                            className="w-full rounded-full py-4 pl-6 pr-14 outline-none border focus:ring-4 transition-all shadow-xl backdrop-blur-xl font-medium bg-white/90 dark:bg-slate-800/90 border-indigo-100 dark:border-slate-700 text-slate-700 dark:text-white focus:border-indigo-500 focus:ring-indigo-50/50 dark:focus:ring-indigo-900/50 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className="absolute right-2 top-2 bottom-2 w-10 h-10 flex items-center justify-center bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-200 disabled:bg-slate-500 active:scale-90 transition-all hover:bg-indigo-700"
                        >
                            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-0.5" />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
