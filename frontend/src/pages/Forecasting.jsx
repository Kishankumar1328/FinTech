import React, { useState, useEffect } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import {
    TrendingUp,
    AlertTriangle,
    Zap,
    Target,
    Sparkles,
    ChevronRight,
    Info,
    Layers,
    Activity,
    ArrowUpRight,
    ShieldCheck
} from 'lucide-react';
import { forecastingService } from '../services/api';
import { KPICardSkeleton, ChartSkeleton } from '../components/ui/Skeleton';

const Forecasting = () => {
    const [scenario, setScenario] = useState('Realistic');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchForecast = async () => {
            setLoading(true);
            try {
                const response = await forecastingService.getForecast(scenario);
                setData(response);
            } catch (error) {
                console.error("Failed to fetch forecast", error);
            } finally {
                setLoading(false);
            }
        };
        fetchForecast();
    }, [scenario]);

    const currentScenario = data?.scenarios[scenario];

    const processedData = data?.baseData.map(d => ({
        ...d,
        revenue: d.isForecast ? Math.round(d.revenue * currentScenario.multiplier) : d.revenue,
        cash: d.isForecast ? Math.round(d.cash * (1 + (currentScenario.multiplier - 1) * 0.5)) : d.cash
    }));

    const InsightCard = ({ icon: Icon, title, desc, color }) => (
        <div className={`card card-hover card-${color} p-8 flex gap-6 group`}>
            <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-brand-${color}/20 group-hover:border-brand-${color}/30 transition-all shadow-xl`}>
                <Icon size={24} className={`text-brand-${color}`} />
            </div>
            <div className="flex-1 text-left">
                <h4 className="text-lg font-bold text-white tracking-tight mb-2 uppercase">{title}</h4>
                <p className="text-sm font-medium text-slate-500 leading-relaxed group-hover:text-slate-300 transition-colors">
                    "{desc}"
                </p>
            </div>
        </div>
    );

    if (loading && !data) {
        return (
            <div className="space-y-12">
                <div className="flex justify-between items-end pb-8">
                    <div className="space-y-4">
                        <KPICardSkeleton className="w-64 h-8" />
                        <KPICardSkeleton className="w-96 h-4" />
                    </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                    <div className="lg:col-span-3">
                        <ChartSkeleton />
                    </div>
                    <div className="space-y-10">
                        <KPICardSkeleton className="h-96" />
                        <KPICardSkeleton className="h-48" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center shadow-xl shadow-brand-purple/20">
                        <Layers className="text-white" size={32} />
                    </div>
                    <div className="text-left">
                        <h1 className="text-4xl font-black text-white tracking-tight">AI Predictive Modeling</h1>
                        <p className="text-sm font-medium text-slate-500 mt-2">Scenario synthesis powered by deep-learning financial forecasting.</p>
                    </div>
                </div>

                <div className="flex bg-slate-900 border border-white/5 p-1.5 rounded-2xl shadow-inner relative overflow-hidden">
                    {loading && <div className="absolute inset-0 z-10 bg-slate-900/40 backdrop-blur-[1px]" />}
                    {Object.keys(data?.scenarios).map(s => (
                        <button
                            key={s}
                            onClick={() => setScenario(s)}
                            className={`
                px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all relative z-20
                ${scenario === s
                                    ? `bg-brand-${data.scenarios[s].colorClass}/20 text-brand-${data.scenarios[s].colorClass} shadow-lg border border-brand-${data.scenarios[s].colorClass}/30`
                                    : 'text-slate-500 hover:text-slate-300'}
              `}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                <div className="lg:col-span-3 card bg-slate-900/40 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-blue/5 rounded-full blur-[100px] z-0 animate-pulse" />
                    {loading && (
                        <div className="absolute inset-0 z-20 bg-slate-930/40 backdrop-blur-sm flex items-center justify-center">
                            <Sparkles className="animate-spin text-brand-purple" size={32} />
                        </div>
                    )}

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-16">
                            <div className="space-y-1 text-left">
                                <h2 className="text-2xl font-black text-white tracking-tight">Projection Variance</h2>
                                <p className="text-xs text-slate-500">Revenue & Cash Liquidity across Q1/Q2 2026.</p>
                            </div>
                            <div className="flex items-center gap-8">
                                <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                                    <div className="w-3 h-3 rounded-full bg-brand-blue animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Active Forecast</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-[2px] bg-white/10 rounded-full" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Historical Trend</span>
                                </div>
                            </div>
                        </div>

                        <div className="h-[500px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={processedData}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#475a7c" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#475a7c" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorScenario" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={currentScenario.color} stopOpacity={0.3} />
                                            <stop offset="95%" stopColor={currentScenario.color} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={15} />
                                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `$${v / 1000}k`} dx={-15} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                                        itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke={currentScenario.color}
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorScenario)"
                                        animationDuration={1000}
                                    />
                                    <Line type="monotone" dataKey="cash" stroke="#1e293b" strokeWidth={2} dot={false} strokeDasharray="4 4" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="space-y-10">
                    <div className={`card card-hover card-${currentScenario.colorClass} flex flex-col items-center justify-center py-16 text-center group`}>
                        <div className="flex items-center justify-between w-full px-8 mb-10">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Certainty Index</h3>
                            <div className="flex items-center gap-1 bg-brand-green/20 text-brand-green px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-brand-green/20">
                                <ShieldCheck size={10} /> Validated
                            </div>
                        </div>

                        <div className="space-y-2 mb-12">
                            <div className={`text-6xl font-black text-white tracking-tighter transition-all group-hover:scale-110`}>{currentScenario.growth}</div>
                            <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Projected Yield</p>
                        </div>

                        <div className="w-full px-8 space-y-8">
                            <div className="space-y-3">
                                <div className="flex justify-between text-[11px] font-black uppercase text-slate-400 tracking-wider">
                                    <span>Forecast Fit</span>
                                    <span className="text-white">92%</span>
                                </div>
                                <div className="h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                    <div className={`h-full bg-gradient-to-r from-brand-blue to-brand-purple transition-all duration-1000`} style={{ width: '92%' }} />
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                <div className="flex items-center gap-3">
                                    <Activity size={14} className="text-brand-purple" />
                                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Model Risk</span>
                                </div>
                                <span className={`text-xs font-black uppercase tracking-widest text-${currentScenario.risk === 'Low' ? 'brand-green' : currentScenario.risk === 'Medium' ? 'brand-amber' : 'brand-red'}`}>{currentScenario.risk}</span>
                            </div>
                        </div>
                    </div>

                    <div className="card bg-brand-blue/5 border-brand-blue/20 p-8 group">
                        <div className="flex items-center gap-3 mb-6">
                            <Sparkles size={18} className="text-brand-blue group-hover:rotate-12 transition-transform" />
                            <h4 className="text-sm font-black text-white tracking-tight uppercase">AI Commentary</h4>
                        </div>
                        <div className="relative">
                            {loading && <div className="space-y-2"><div className="h-4 bg-white/5 rounded w-full animate-pulse"></div><div className="h-4 bg-white/5 rounded w-5/6 animate-pulse"></div></div>}
                            {!loading && (
                                <p className="text-sm font-medium text-slate-400 leading-relaxed italic pr-4 text-left">
                                    "Current net revenue velocity supports a high-confidence {scenario} scenario if seasonal OpEx overhead remains below the 12% barrier."
                                </p>
                            )}
                        </div>
                        <button className="mt-8 flex items-center gap-2 text-[10px] font-black text-brand-blue uppercase tracking-[0.2em] group-hover:translate-x-1 transition-all">
                            Deep Dive Analysis <ArrowUpRight size={14} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <InsightCard icon={TrendingUp} title="Profit Scalability" desc="Predicted top-line expansion yields an 8% profit delta over Q2 baseline." color="blue" />
                <InsightCard icon={Zap} title="Liquidity Shield" desc="Strategic AR acceleration offsets projected seasonal dips in late April." color="teal" />
                <InsightCard icon={AlertTriangle} title="Variance Signal" desc="Volatility risk increases under Aggressive modeling. Monitor cash reserves." color="amber" />
            </div>

            <button className="w-full h-24 card bg-gradient-to-r from-brand-blue/10 to-brand-purple/10 border-brand-blue/20 flex items-center justify-between group hover:border-brand-blue/40 transition-all cursor-pointer overflow-hidden p-0 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-brand-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-10 px-12 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-blue shadow-xl group-hover:scale-110 transition-transform">
                        <Target size={28} />
                    </div>
                    <div className="text-left">
                        <h3 className="text-2xl font-black text-white tracking-tighter">Run Advanced Stress Simulation</h3>
                        <p className="text-sm font-medium text-slate-500 mt-1">Model global resilience against 5 simultaneous macroeconomic shock vectors.</p>
                    </div>
                </div>
                <div className="px-12 relative z-10">
                    <div className="w-14 h-14 rounded-full bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-brand-blue group-hover:bg-brand-blue group-hover:text-white transition-all shadow-xl">
                        <ChevronRight size={28} />
                    </div>
                </div>
            </button>
        </div>
    );
};

export default Forecasting;
