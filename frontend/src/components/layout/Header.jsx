import React from 'react';
import { Search, Bell, Globe, ChevronDown, User, Sparkles } from 'lucide-react';

const Header = () => {
    return (
        <header className="h-20 border-b border-white/5 bg-slate-930/50 backdrop-blur-xl px-12 flex items-center justify-between sticky top-0 z-30 transition-all">
            <div className="flex items-center gap-4 bg-slate-900/80 border border-white/5 rounded-2xl px-6 py-2.5 w-[500px] transition-all focus-within:ring-2 focus-within:ring-brand-blue/30 focus-within:border-brand-blue/50 group">
                <Search size={18} className="text-slate-500 group-focus-within:text-brand-blue transition-colors" />
                <input
                    type="text"
                    placeholder="Quick search: Transactions, Reports, AI Insights..."
                    className="bg-transparent border-none text-sm font-medium text-slate-300 placeholder:text-slate-600 focus:outline-none w-full"
                />
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                    <kbd>⌘</kbd> <kbd>K</kbd>
                </div>
            </div>

            <div className="flex items-center gap-8">
                <div className="flex items-center gap-6 pr-8 border-r border-white/10 text-slate-400">
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/5 hover:text-white transition-all">
                        <Globe size={18} />
                        <span className="text-[11px] font-bold">EN</span>
                    </button>
                    <div className="relative">
                        <button className="p-2 rounded-xl hover:bg-white/5 hover:text-white transition-all">
                            <Bell size={18} />
                        </button>
                        <div className="absolute top-2 right-2 w-2 h-2 bg-brand-red rounded-full border-2 border-slate-900 shadow-lg shadow-brand-red/20" />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-brand-purple/10 text-brand-purple rounded-xl hover:bg-brand-purple/20 transition-all border border-brand-purple/20 group">
                        <Sparkles size={16} className="group-hover:rotate-12 transition-transform" />
                        <span className="text-[11px] font-bold">Try AI Analyst</span>
                    </button>
                </div>

                <button className="flex items-center gap-4 p-1.5 pr-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-blue to-cyan-400 flex items-center justify-center p-0.5">
                        <div className="w-full h-full rounded-[10px] bg-slate-900 flex items-center justify-center text-xs font-black text-white">
                            AD
                        </div>
                    </div>
                    <div className="text-left hidden lg:block">
                        <h4 className="text-[13px] font-bold text-white tracking-tight leading-none mb-1">Alex Draper</h4>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Global Executive</p>
                    </div>
                    <ChevronDown size={14} className="text-slate-500 group-hover:text-white transition-colors" />
                </button>
            </div>
        </header>
    );
};

export default Header;
