import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    UploadCloud,
    Activity,
    Zap,
    PieChart,
    Globe,
    LineChart,
    Lightbulb,
    FileText,
    ShieldCheck,
    Settings,
    Menu,
    X,
    ChevronLeft,
    ChevronRight,
    Sparkles,
    LogOut,
    UserCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '../LanguageSelector';

const Sidebar = ({ isOpen, toggle, isCollapsed, setCollapsed }) => {
    const { t } = useTranslation();
    const { logout } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        { name: t('dashboard'), icon: LayoutDashboard, path: '/dashboard', color: 'brand-blue' },
        { name: t('upload'), icon: UploadCloud, path: '/upload', color: 'brand-purple' },
        { name: t('score'), icon: Activity, path: '/health', color: 'brand-green' },
        { name: t('cash_flow'), icon: Zap, path: '/cashflow', color: 'brand-teal' },
        { name: t('expenses'), icon: PieChart, path: '/expenses', color: 'brand-amber' },
        { name: t('benchmark'), icon: Globe, path: '/benchmark', color: 'brand-blue' },
        { name: t('forecasting'), icon: LineChart, path: '/forecasting', color: 'brand-purple', badge: 'AI' },
        { name: t('recommendations'), icon: Lightbulb, path: '/recommendations', color: 'brand-green' },
        { name: t('reports'), icon: FileText, path: '/reports', color: 'brand-blue' },
        { name: t('compliance'), icon: ShieldCheck, path: '/compliance', color: 'brand-teal' },
        { name: t('settings'), icon: Settings, path: '/settings', color: 'slate-400' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            {/* Mobile Toggle Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={toggle}
                />
            )}

            <div className={`
                fixed inset-y-0 left-0 z-50 bg-slate-930/80 backdrop-blur-xl border-r border-white/5 transform transition-all duration-500 ease-out lg:static lg:inset-0
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                ${isCollapsed ? 'w-24' : 'w-72'}
            `}>
                <div className="h-full flex flex-col p-6 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-10 px-2">
                        <div className={`flex items-center gap-4 transition-all duration-300 ${isCollapsed ? 'opacity-0 scale-50' : 'opacity-100 scale-100'}`}>
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center shadow-lg shadow-brand-blue/20 shrink-0">
                                <ShieldCheck className="text-white" size={24} />
                            </div>
                            {!isCollapsed && <span className="text-xl font-black text-white tracking-tight whitespace-nowrap">FinSentinel</span>}
                        </div>
                        <button
                            onClick={() => setCollapsed(!isCollapsed)}
                            className="hidden lg:flex w-8 h-8 rounded-xl bg-white/5 border border-white/5 items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-all shrink-0"
                        >
                            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                        </button>
                        <button onClick={toggle} className="lg:hidden text-slate-400 hover:text-white">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Language Selector */}
                    {!isCollapsed && (
                        <div className="px-2 mb-6">
                            <LanguageSelector />
                        </div>
                    )}

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto overflow-x-hidden px-1 space-y-2 custom-scrollbar pr-2">
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `
                                    group flex items-center px-4 py-3.5 rounded-2xl text-[13px] font-bold tracking-wide transition-all relative overflow-hidden
                                    ${isActive
                                        ? `bg-white/5 text-white shadow-xl border border-${item.color}/30`
                                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'}
                                    ${isCollapsed ? 'justify-center' : 'gap-4'}
                                `}
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <div className={`absolute left-0 top-0 bottom-0 w-1 bg-${item.color} shadow-[0_0_12px_rgba(59,130,246,0.5)]`} />
                                        )}

                                        <div className={`transition-all duration-300 ${isActive ? `text-${item.color} scale-110` : 'text-slate-600 group-hover:text-slate-300'}`}>
                                            <item.icon size={20} />
                                        </div>

                                        {!isCollapsed && (
                                            <>
                                                <span className="whitespace-nowrap flex-1">{item.name}</span>
                                                {item.badge && (
                                                    <span className={`bg-${item.color}/10 text-${item.color} text-[9px] px-2 py-0.5 rounded-full font-black uppercase border border-${item.color}/20 animate-pulse`}>
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </>
                                        )}

                                        {isCollapsed && (
                                            <div className="fixed left-24 px-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-2xl">
                                                {item.name}
                                            </div>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Footer Section */}
                    <div className="mt-auto space-y-4 pt-4 border-t border-white/5">
                        <button
                            onClick={handleLogout}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[13px] font-bold text-slate-500 hover:text-brand-red hover:bg-brand-red/5 transition-all group overflow-hidden
                                ${isCollapsed ? 'justify-center' : ''}`}
                        >
                            <LogOut size={20} />
                            {!isCollapsed && <span>Terminate Session</span>}
                            {isCollapsed && (
                                <div className="fixed left-24 px-4 py-2 bg-slate-900 border border-brand-red/20 rounded-xl text-brand-red text-xs opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-2xl">
                                    Logout
                                </div>
                            )}
                        </button>

                        {!isCollapsed && (
                            <div className="p-4 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center gap-4 group cursor-pointer hover:bg-white/5 transition-all">
                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-brand-blue group-hover:bg-brand-blue/10 transition-all">
                                    <UserCircle size={24} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black text-white truncate">Enterprise Tier</p>
                                    <p className="text-[10px] font-bold text-slate-600 truncate uppercase tracking-widest mt-0.5">Active Instance</p>
                                </div>
                                <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {!isOpen && (
                <button
                    onClick={toggle}
                    className="fixed top-6 left-6 z-40 p-3 bg-slate-900 border border-white/5 text-white rounded-2xl shadow-xl lg:hidden hover:bg-slate-800 transition-colors"
                >
                    <Menu size={24} />
                </button>
            )}
        </>
    );
};

export default Sidebar;
