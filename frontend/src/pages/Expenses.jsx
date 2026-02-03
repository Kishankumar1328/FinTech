import React, { useState, useEffect } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import {
    TrendingDown,
    AlertTriangle,
    Target,
    DollarSign,
    Info,
    Sparkles,
    ArrowRight
} from 'lucide-react';
import { expenseService } from '../services/api';
import { KPICardSkeleton, ChartSkeleton } from '../components/ui/Skeleton';

const Expenses = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchExpenses = async () => {
            setLoading(true);
            try {
                const response = await expenseService.getExpenses();
                setData(response);
            } catch (error) {
                console.error("Failed to fetch expense data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchExpenses();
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    <KPICardSkeleton className="h-32" />
                    <KPICardSkeleton className="h-32" />
                    <KPICardSkeleton className="h-32" />
                    <KPICardSkeleton className="h-32" />
                </div>
                <ChartSkeleton />
            </div>
        );
    }

    const iconMap = {
        DollarSign: DollarSign,
        TrendingDown: TrendingDown,
        Target: Target,
        AlertTriangle: AlertTriangle
    };

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="text-left">
                    <div className="flex items-center gap-2 mb-3">
                        <TrendingDown className="text-brand-purple" size={20} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-purple">Operational Efficiency</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">Cost Intelligence</h1>
                    <p className="text-sm font-medium text-slate-500 mt-2">Granular breakdown of operational expenditures and burn efficiency via AI synthesis.</p>
                </div>
                <div className="flex bg-slate-900 border border-white/5 p-1.5 rounded-2xl shadow-inner h-fit">
                    <button className="px-6 py-2 bg-brand-purple/20 text-brand-purple border border-brand-purple/30 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg">Month</button>
                    <button className="px-6 py-2 text-slate-500 hover:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest transition-all">Fiscal Year</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                {data?.kpis.map((kpi, i) => {
                    const Icon = iconMap[kpi.icon] || DollarSign;
                    return (
                        <div key={i} className={`card card-hover card-${kpi.status.split('-')[1]} group text-left`}>
                            <div className={`p-4 bg-white/10 text-white w-fit rounded-2xl mb-8 shadow-xl border border-white/5 group-hover:scale-110 transition-transform`}>
                                <Icon size={24} />
                            </div>
                            <p className="kpi-label">{kpi.label}</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-white tracking-tight">{kpi.value}</h3>
                                <span className={`text-[11px] font-black px-3 py-1 rounded-full ${kpi.trend.includes('-') || kpi.trend === 'Stable' || kpi.trend.includes('+4.1%') ? 'bg-brand-green/10 text-brand-green border border-brand-green/20' : 'bg-brand-red/10 text-brand-red border border-brand-red/20'}`}>{kpi.trend}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 card bg-slate-900/40 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-purple/5 rounded-full blur-[120px]" />
                    <div className="relative z-10 text-left">
                        <div className="flex items-center justify-between mb-16 px-4">
                            <h2 className="text-xl font-black text-white tracking-tight uppercase tracking-widest leading-none">Category Allocation Matrix</h2>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                Real-time Synthesis
                            </div>
                        </div>

                        <div className="flex flex-col lg:flex-row gap-20 items-center px-4 pb-4">
                            <div className="h-72 w-72 relative group">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data?.expenseData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={75}
                                            outerRadius={105}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {data?.expenseData.map((entry, index) => (
                                                <Cell key={index} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none group-hover:scale-110 transition-transform">
                                    <span className="text-4xl font-black text-white tracking-tighter">100%</span>
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Total Burn</span>
                                </div>
                            </div>

                            <div className="flex-1 space-y-6 w-full relative">
                                {data?.expenseData.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/[0.03] transition-all cursor-pointer group/item">
                                        <div className="flex items-center gap-5">
                                            <div className="w-4 h-4 rounded-md shadow-lg" style={{ backgroundColor: item.color }} />
                                            <span className="text-sm font-bold text-slate-400 group-hover/item:text-white transition-colors">{item.name}</span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-black text-white tracking-tight">${(item.value / 1000).toFixed(0)}K</p>
                                            <div className="flex items-center justify-end gap-2 mt-1">
                                                <span className={`text-[10px] font-black ${item.trend.includes('-') || item.trend === 'Stable' ? 'text-brand-green' : 'text-brand-red'}`}>{item.trend}</span>
                                                <div className={`w-1 h-1 rounded-full ${item.trend.includes('-') || item.trend === 'Stable' ? 'bg-brand-green' : 'bg-brand-red'}`} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-b from-slate-900 to-slate-930 border-brand-red/20 shadow-2xl relative group overflow-hidden text-left">
                    <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-brand-red/5 rounded-full blur-[80px]" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="w-10 h-10 rounded-2xl bg-brand-purple/10 text-brand-purple flex items-center justify-center border border-brand-purple/20 shadow-lg">
                                <Sparkles size={20} />
                            </div>
                            <h2 className="text-base font-black text-white uppercase tracking-widest">Efficiency Audit</h2>
                        </div>

                        <div className="space-y-10">
                            <div className="p-6 rounded-2xl bg-brand-red/5 border border-brand-red/20 group hover:border-brand-red/40 transition-all cursor-pointer shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-2 text-brand-red opacity-10 group-hover:rotate-12 transition-all">
                                    <AlertTriangle size={48} />
                                </div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-brand-red animate-pulse" />
                                    <h4 className="text-[10px] font-black text-brand-red uppercase tracking-widest">Anomalous Spike Signal</h4>
                                </div>
                                <p className="text-xl font-bold text-white tracking-tight leading-tight">SaaS Infrastructure +18.4% Variance</p>
                                <p className="text-xs font-medium text-slate-500 mt-4 leading-relaxed italic group-hover:text-slate-300 transition-colors pr-6">
                                    "Duplicate cloud instances detected in Q1 stack. Immediate redundancy cleanup recommended to recover <span className="text-white font-bold">$1.2k/mo</span>."
                                </p>
                            </div>

                            <div className="pt-10 border-t border-white/5 space-y-6">
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-3">
                                        <Target className="text-brand-purple" size={16} />
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Consolidation Grade</span>
                                    </div>
                                    <span className="text-[10px] font-black text-brand-green px-3 py-1 rounded-full bg-brand-green/10 border border-brand-green/20 uppercase tracking-widest">Excellent</span>
                                </div>
                                <div className="flex items-center gap-6">
                                    <span className="text-4xl font-black text-white tracking-tighter">88%</span>
                                    <div className="flex-1 h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5 p-0.5">
                                        <div className="h-full bg-gradient-to-r from-brand-blue to-brand-purple rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(59,130,246,0.5)]" style={{ width: '88%' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card bg-slate-900/40 p-12 relative group overflow-hidden text-left">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-blue/5 rounded-full blur-[120px]" />
                <div className="flex items-center justify-between mb-16 px-4 relative z-10">
                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tight uppercase tracking-widest leading-none">Burn Rate Trajectory</h2>
                        <p className="text-xs text-slate-500 mt-2">Aggregate operating loss/gain synthesis over trailing 6 months.</p>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        Total Period: <span className="text-white">Jan - Jun 2026</span>
                    </div>
                </div>

                <div className="h-80 w-full relative z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data?.monthlyTrend}>
                            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                            <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={15} />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `$${v / 1000}k`} dx={-15} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                                contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                            />
                            <Bar
                                dataKey="amount"
                                fill="rgba(255,255,255,0.05)"
                                radius={[12, 12, 12, 12]}
                                barSize={50}
                                className="transition-all duration-500"
                            >
                                {data?.monthlyTrend.map((entry, index) => (
                                    <Cell
                                        key={index}
                                        fill={index === data.monthlyTrend.length - 1 ? '#8b5cf6' : 'rgba(255,255,255,0.05)'}
                                        className="hover:fill-brand-blue transition-colors cursor-pointer"
                                        style={{ filter: index === data.monthlyTrend.length - 1 ? 'drop-shadow(0 0 12px rgba(139, 92, 246, 0.4))' : 'none' }}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <button className="w-full h-24 card bg-gradient-to-r from-brand-amber/10 to-brand-red/10 border-brand-red/20 flex items-center justify-between group hover:border-brand-red/40 transition-all cursor-pointer overflow-hidden p-0 relative shadow-2xl">
                <div className="absolute inset-0 bg-brand-red/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-10 px-12 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-red shadow-xl group-hover:scale-110 transition-transform">
                        <AlertTriangle size={28} />
                    </div>
                    <div className="text-left">
                        <h3 className="text-2xl font-black text-white tracking-tighter shadow-brand-red/10">Run Cost Optimization Simulation</h3>
                        <p className="text-sm font-medium text-slate-500 mt-1">AI-driven discovery of phantom costs and redundancy clusters across your stack.</p>
                    </div>
                </div>
                <div className="px-12 relative z-10">
                    <div className="w-14 h-14 rounded-full bg-brand-red/10 border border-brand-red/20 flex items-center justify-center text-brand-red group-hover:bg-brand-red group-hover:text-white transition-all shadow-xl">
                        <ArrowRight size={28} />
                    </div>
                </div>
            </button>
        </div>
    );
};

export default Expenses;
