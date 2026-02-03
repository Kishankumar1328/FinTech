import React, { useState, useEffect } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    Cell
} from 'recharts';
import {
    Globe,
    Target,
    TrendingUp,
    Search,
    ChevronRight,
    Medal,
    Sparkles,
    ArrowRight,
    ShieldCheck
} from 'lucide-react';
import { benchmarkService } from '../services/api';
import { KPICardSkeleton, ChartSkeleton } from '../components/ui/Skeleton';

const Benchmark = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchBenchmark = async () => {
            setLoading(true);
            try {
                const response = await benchmarkService.getBenchmark();
                setData(response);
            } catch (error) {
                console.error("Failed to fetch benchmark data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBenchmark();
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
                    <KPICardSkeleton className="h-[450px] md:col-span-2" />
                    <KPICardSkeleton className="h-[450px]" />
                </div>
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-brand-blue to-teal-400 flex items-center justify-center shadow-xl shadow-brand-blue/20">
                        <Globe className="text-white" size={32} />
                    </div>
                    <div className="text-left">
                        <h1 className="text-4xl font-black text-white tracking-tight">Market Intelligence</h1>
                        <p className="text-sm font-medium text-slate-500 mt-2">Comparative benchmarking against 1,240 verified SME profiles.</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 bg-slate-900 border border-white/5 p-4 rounded-3xl shadow-xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-brand-blue/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="text-right pr-4 border-r border-white/10 relative z-10">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Global Rank</p>
                        <p className="text-2xl font-black text-brand-blue tracking-tighter shadow-brand-blue/10">{data?.globalRank}</p>
                    </div>
                    <div className="w-12 h-12 bg-brand-blue/10 text-brand-blue rounded-2xl flex items-center justify-center border border-brand-blue/20 shadow-lg relative z-10 group-hover:scale-110 transition-transform">
                        <Medal size={24} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 card bg-slate-900/40 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-brand-blue/5 rounded-full blur-[100px]" />
                    <div className="relative z-10 text-left">
                        <div className="flex items-center justify-between mb-16">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue border border-brand-blue/20">
                                    <Target size={20} />
                                </div>
                                <h2 className="text-xl font-black text-white tracking-tight">Multi-Vector Competitive Matrix</h2>
                            </div>
                            <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest hidden md:flex">
                                <div className="flex items-center gap-3 px-4 py-2 bg-brand-blue/10 rounded-xl border border-brand-blue/20 text-brand-blue">
                                    <div className="w-2 h-2 rounded-full bg-brand-blue shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                                    <span>Your Organization</span>
                                </div>
                                <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-slate-500">
                                    <div className="w-2 h-2 rounded-full bg-slate-800" />
                                    <span>Regional Benchmark</span>
                                </div>
                            </div>
                        </div>

                        <div className="h-[450px] w-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data?.radarData}>
                                    <PolarGrid stroke="rgba(255,255,255,0.05)" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 13, fontWeight: '800' }} />
                                    <Radar
                                        name="You"
                                        dataKey="B"
                                        stroke="#3b82f6"
                                        fill="#3b82f6"
                                        fillOpacity={0.15}
                                        strokeWidth={3}
                                    />
                                    <Radar
                                        name="Industry"
                                        dataKey="A"
                                        stroke="rgba(255,255,255,0.1)"
                                        fill="transparent"
                                        strokeWidth={2}
                                        strokeDasharray="4 4"
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="space-y-10 text-left">
                    <div className="card border-brand-green/20 bg-brand-green/5 p-10 group hover:translate-y-[-4px] transition-all">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-10 h-10 rounded-2xl bg-brand-green/10 text-brand-green flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                <TrendingUp size={20} />
                            </div>
                            <h4 className="text-xs font-black text-white uppercase tracking-widest">Efficiency Edge</h4>
                        </div>
                        <p className="text-sm font-medium text-slate-400 leading-relaxed italic pr-6 group-hover:text-slate-300 transition-colors">
                            "Your <span className="text-brand-green font-bold">Liquidity Velocity</span> is 30% higher than the top decile, indicating superior institutional cash management."
                        </p>
                    </div>

                    <div className="card border-brand-amber/20 bg-brand-amber/5 p-10 group hover:translate-y-[-4px] transition-all">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-10 h-10 rounded-2xl bg-brand-amber/10 text-brand-amber flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                <Target size={20} />
                            </div>
                            <h4 className="text-xs font-black text-white uppercase tracking-widest">Optimized Target</h4>
                        </div>
                        <p className="text-sm font-medium text-slate-400 leading-relaxed italic pr-6 group-hover:text-slate-300 transition-colors">
                            "OpEx efficiency is 14% below the sector leader 'Cohort-X'. Focus on AI-driven R&D reallocation."
                        </p>
                    </div>

                    <div className="card flex flex-col items-center bg-slate-900/60 p-10 group">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-10">Index Synthesis</h4>
                        <div className="h-40 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data?.barData}>
                                    <XAxis dataKey="name" hide />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                                        contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                                    />
                                    <Bar dataKey="value" barSize={28} radius={[10, 10, 10, 10]}>
                                        {data?.barData.map((entry, index) => (
                                            <Cell
                                                key={index}
                                                fill={entry.name === 'You' ? '#3b82f6' : 'rgba(255,255,255,0.05)'}
                                                className="transition-all duration-500 hover:opacity-80"
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-8 flex items-center gap-2 group-hover:scale-105 transition-transform">
                            <Sparkles size={12} className="text-brand-blue" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cohort comparison: Retail-Tech</p>
                        </div>
                    </div>
                </div>
            </div>

            <button className="w-full card p-10 border-brand-blue/20 bg-brand-blue/5 flex items-center justify-between group hover:border-brand-blue/40 transition-all cursor-pointer relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-brand-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-10 relative z-10 text-left">
                    <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-white/5 flex items-center justify-center text-brand-blue shadow-2xl group-hover:rotate-12 transition-transform">
                        <Search size={32} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-white tracking-tight leading-none mb-3">Regional Performance Drilldown</h3>
                        <p className="text-base font-medium text-slate-500">Isolate your performance matrix against hyper-local ZIP codes or targeted turnover brackets.</p>
                    </div>
                </div>
                <div className="w-14 h-14 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-all shadow-xl relative z-10">
                    <ArrowRight size={28} />
                </div>
            </button>
        </div>
    );
};

export default Benchmark;
