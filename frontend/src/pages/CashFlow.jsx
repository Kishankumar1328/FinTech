import React, { useState, useEffect } from 'react';
import {
    Zap,
    TrendingUp,
    Calendar,
    AlertCircle,
    Sparkles,
    ChevronRight,
    ArrowRight,
    Wallet
} from 'lucide-react';
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { cashFlowService } from '../services/api';
import { KPICardSkeleton, ChartSkeleton } from '../components/ui/Skeleton';

const CashFlow = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchCashFlow = async () => {
            setLoading(true);
            try {
                const response = await cashFlowService.getCashFlow();
                setData(response);
            } catch (error) {
                console.error("Failed to fetch cash flow data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCashFlow();
    }, []);

    if (loading && !data) {
        return (
            <div className="space-y-12">
                <div className="flex justify-between items-end pb-8">
                    <div className="space-y-4 text-left">
                        <KPICardSkeleton className="w-64 h-8" />
                        <KPICardSkeleton className="w-96 h-4" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    <KPICardSkeleton className="h-32" />
                    <KPICardSkeleton className="h-32" />
                    <KPICardSkeleton className="h-32" />
                </div>
                <ChartSkeleton />
            </div>
        );
    }

    const iconMap = {
        Zap: Zap,
        TrendingUp: TrendingUp,
        Calendar: Calendar
    };

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="text-left">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="text-brand-teal" size={20} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-teal">Liquidity Synthesis</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">Cash Flow Dynamics</h1>
                    <p className="text-sm font-medium text-slate-500 mt-2">Real-time monitoring of institutional liquidity cycles and capital velocity.</p>
                </div>
                <div className="flex bg-slate-900 border border-white/5 p-1.5 rounded-2xl shadow-inner h-fit">
                    <button className="px-6 py-2 bg-brand-teal/20 text-brand-teal border border-brand-teal/30 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg">Month</button>
                    <button className="px-6 py-2 text-slate-500 hover:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest transition-all">Quarter</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {data?.kpis.map((kpi, i) => {
                    const Icon = iconMap[kpi.icon] || Zap;
                    return (
                        <div key={i} className={`card card-hover card-${kpi.color.split('-')[1]} group text-left`}>
                            <div className={`p-4 bg-white/10 text-white w-fit rounded-2xl mb-8 shadow-xl border border-white/5 group-hover:scale-110 transition-transform`}>
                                <Icon size={24} />
                            </div>
                            <p className="kpi-label">{kpi.label}</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-white tracking-tight">{kpi.value}</h3>
                                <span className={`text-[11px] font-black px-3 py-1 rounded-full ${kpi.trend.includes('↑') ? 'bg-brand-green/10 text-brand-green border border-brand-green/20' : 'bg-brand-red/10 text-brand-red border border-brand-red/20'}`}>{kpi.trend}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 card bg-slate-900/40 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-brand-teal/5 rounded-full blur-[120px]" />
                    <div className="relative z-10 text-left">
                        <div className="flex items-center justify-between mb-16">
                            <div>
                                <h2 className="text-xl font-bold text-white tracking-tight uppercase tracking-widest">Velocity Ledger</h2>
                                <p className="text-xs text-slate-500 mt-1">Institutional Inflow vs. Operating Outflow Trends.</p>
                            </div>
                            <div className="flex items-center gap-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-brand-green shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Inflow</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-brand-red shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Outflow</span>
                                </div>
                            </div>
                        </div>
                        <div className="h-[400px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data?.cashData}>
                                    <defs>
                                        <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={15} />
                                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `$${v / 1000}k`} dx={-15} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                                    />
                                    <Area type="monotone" dataKey="inflow" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorInflow)" />
                                    <Area type="monotone" dataKey="outflow" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorOutflow)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-slate-900 to-slate-930 border-brand-amber/20 text-left">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="w-10 h-10 rounded-2xl bg-brand-amber/10 text-brand-amber flex items-center justify-center border border-brand-amber/20 shadow-lg">
                            <AlertCircle size={20} />
                        </div>
                        <h2 className="text-base font-black text-white uppercase tracking-widest">Asset Liquidity</h2>
                    </div>

                    <div className="space-y-10">
                        <div className="p-6 rounded-2xl bg-brand-amber/5 border border-brand-amber/20 group hover:border-brand-amber/40 transition-all">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-brand-amber animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                                <h4 className="text-[10px] font-black text-brand-amber uppercase tracking-widest">High Exposure Signal</h4>
                            </div>
                            <p className="text-xl font-bold text-white tracking-tight">$28,000 Pending Recall</p>
                            <p className="text-xs font-medium text-slate-500 mt-4 leading-relaxed italic group-hover:text-slate-300 transition-colors pr-6">
                                "Average payout delay creates a 4-day exposure gap relative to credit cycles. Recommended immediate AR reconciliation."
                            </p>
                        </div>

                        <div className="space-y-8 pt-6 border-t border-white/5">
                            {data?.distribution.map((d, i) => (
                                <div key={i} className="group">
                                    <div className="flex justify-between text-[11px] font-black mb-3">
                                        <span className="text-slate-500 group-hover:text-white transition-colors uppercase tracking-widest">{d.label}</span>
                                        <span className="text-white mono">${(d.value / 1000).toFixed(1)}k</span>
                                    </div>
                                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                        <div
                                            className={`h-full transition-all duration-1000 bg-${d.colorClass}`}
                                            style={{ width: `${(d.value / 85000) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="card bg-slate-900/40 p-12">
                <div className="flex items-center justify-between mb-16 px-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 text-brand-blue flex items-center justify-center">
                            <Wallet size={24} />
                        </div>
                        <h2 className="text-xl font-black text-white tracking-tight uppercase tracking-widest">Optimization Strategy Deck</h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { label: 'Incentives', value: '+$12K Target', desc: 'Implement early-payout discounts (Net-15) for Tier-1 enterprise clients.', icon: Wallet, color: 'blue' },
                        { label: 'Negotiation', value: 'Delay $8.5K', desc: 'Secure 15-day extension variants for all Q1 operational suppliers.', icon: Calendar, color: 'purple' },
                        { label: 'Liquidation', value: 'Unlock $4.2K', desc: 'Reduce slow-moving Category-C inventory from trailing Q4 stock.', icon: Zap, color: 'teal' }
                    ].map((act, i) => (
                        <div key={i} className={`card p-8 bg-slate-930/80 border border-white/5 hover:border-brand-${act.color}/40 cursor-pointer transition-all group relative overflow-hidden text-left`}>
                            <div className={`absolute top-0 right-0 p-1 text-brand-${act.color} opacity-0 group-hover:opacity-10 transition-opacity`}>
                                <div className="absolute top-0 right-0 p-1">
                                    <Zap size={64} />
                                </div>
                            </div>
                            <div className="flex items-center gap-4 mb-8 relative z-10">
                                <div className={`p-3 bg-brand-${act.color}/10 text-brand-${act.color} rounded-2xl border border-brand-${act.color}/20 group-hover:scale-110 transition-transform shadow-lg shadow-brand-${act.color}/10`}>
                                    <Zap size={20} />
                                </div>
                                <h4 className="text-base font-bold text-white tracking-tight">{act.label}</h4>
                            </div>
                            <p className="text-xs font-medium text-slate-500 mb-8 leading-relaxed italic group-hover:text-slate-300 transition-colors pr-6">"{act.desc}"</p>
                            <div className="flex items-center justify-between relative z-10">
                                <span className={`text-[10px] font-black text-brand-green px-3 py-1.5 rounded-full bg-brand-green/10 border border-brand-green/20 uppercase tracking-[0.2em]`}>{act.value}</span>
                                <ArrowRight size={18} className="text-slate-700 group-hover:text-white group-hover:translate-x-1 transition-all" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CashFlow;
