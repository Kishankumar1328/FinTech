import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    Target,
    Activity,
    ChevronRight,
    TrendingUp,
    Info,
    Sparkles,
    Zap,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import ScoreGauge from '../components/ScoreGauge';
import RiskBadge from '../components/RiskBadge';
import { healthService } from '../services/api';
import { KPICardSkeleton, ListSkeleton } from '../components/ui/Skeleton';

const FinancialHealth = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchHealthData = async () => {
            setLoading(true);
            try {
                const response = await healthService.getHealthMetrics();
                setData(response);
            } catch (error) {
                console.error("Failed to fetch health data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHealthData();
    }, []);

    if (loading && !data) {
        return (
            <div className="space-y-12">
                <div className="flex justify-between items-end pb-8">
                    <div className="space-y-4">
                        <KPICardSkeleton className="w-64 h-8" />
                        <KPICardSkeleton className="w-96 h-4" />
                    </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                    <KPICardSkeleton className="h-[500px]" />
                    <div className="xl:col-span-2">
                        <ListSkeleton count={5} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="text-left">
                    <div className="flex items-center gap-2 mb-3">
                        <Activity className="text-brand-green" size={20} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-green">Strategic Analysis</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">Financial Vitality Card</h1>
                    <p className="text-sm font-medium text-slate-500 mt-2">Deep-dive into the core health metrics driving your institutional stability.</p>
                </div>
                <div className="flex items-center gap-4">
                    <RiskBadge riskLevel={data?.riskLevel || "Low"} />
                    <button className="btn-primary h-12">
                        <Target size={18} /> Optimization Roadmap
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-1 card bg-gradient-to-b from-slate-900 to-slate-930 flex flex-col items-center justify-center py-20 relative group overflow-hidden">
                    <div className="absolute top-10 right-10 p-3 rounded-2xl bg-brand-green/10 text-brand-green border border-brand-green/20">
                        <ShieldCheck size={24} />
                    </div>
                    {loading && <div className="absolute inset-0 z-20 bg-slate-930/40 backdrop-blur-sm" />}

                    <div className="relative inline-flex items-center justify-center p-16 bg-white/[0.02] rounded-full border border-white/5">
                        <ScoreGauge score={data?.score || 0} size={220} />
                        <div className="absolute inset-0 flex flex-col items-center justify-center transition-transform group-hover:scale-105">
                            <span className="text-7xl font-black text-white tracking-tighter shadow-brand-green/20">{data?.score || 0}</span>
                            <span className="text-xs font-black text-brand-green uppercase tracking-[0.2em] mt-2">Aggregate</span>
                        </div>
                    </div>

                    <div className="mt-16 text-center space-y-4 px-10">
                        <h3 className="text-xl font-bold text-white tracking-tight">Premium Health Grade</h3>
                        <p className="text-sm font-medium text-slate-500 leading-relaxed">
                            Your business demonstrates institutional-grade stability across all audited vectors.
                        </p>
                        <div className="flex items-center justify-center gap-2 text-[10px] font-black text-brand-blue uppercase tracking-widest pt-4">
                            <CheckCircle2 size={12} /> Last Audit: Just Now
                        </div>
                    </div>
                </div>

                <div className="xl:col-span-2 space-y-6 relative">
                    {loading && <div className="absolute inset-0 z-10 bg-slate-930/10 backdrop-blur-[1px] rounded-3xl" />}
                    {data?.metrics.map((metric, i) => (
                        <div key={i} className={`card p-8 flex items-center justify-between group cursor-default hover:bg-white/5 transition-all border-l-[6px] border-${metric.color} text-left`}>
                            <div className="flex items-center gap-10">
                                <div className={`w-16 h-16 rounded-2xl bg-white/5 flex flex-col items-center justify-center border border-white/10 group-hover:border-${metric.color}/30 transition-all shadow-xl shrink-0`}>
                                    <span className={`text-2xl font-black text-${metric.color}`}>{metric.score}</span>
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Score</span>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <Sparkles size={16} className={`text-${metric.color}`} />
                                        <h4 className="text-base font-bold text-white tracking-tight group-hover:text-white transition-colors">{metric.label}</h4>
                                    </div>
                                    <p className="text-xs font-medium text-slate-500 italic max-w-md leading-relaxed group-hover:text-slate-300 transition-colors">
                                        "{metric.desc}"
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-10">
                                <div className="hidden md:block text-right">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Impact Weight</p>
                                    <p className="text-lg font-black text-white/50 group-hover:text-white transition-colors">{metric.weight}%</p>
                                </div>
                                <button className={`w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-slate-600 hover:text-white hover:bg-${metric.color} transition-all`}>
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="card bg-brand-blue/5 border-brand-blue/20 p-10 group hover:translate-y-[-4px] transition-all text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl" />
                    <div className="flex items-start gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-brand-blue/10 text-brand-blue border border-brand-blue/20 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <ShieldCheck size={28} />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-xl font-bold text-white tracking-tight mb-2">Stability Assurance</h4>
                            <p className="text-sm font-medium text-slate-400 leading-relaxed pr-8">
                                Our model predicts a <span className="text-brand-blue font-bold">96.8% probability</span> of achieving Category-A status next quarter based on current net-margin velocity.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card bg-brand-purple/5 border-brand-purple/20 p-10 group hover:translate-y-[-4px] transition-all text-left">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4 text-brand-purple">
                            <div className="w-10 h-10 rounded-2xl bg-brand-purple/10 flex items-center justify-center">
                                <Target size={24} />
                            </div>
                            <h4 className="text-xl font-bold text-white tracking-tight">Target Optimization</h4>
                        </div>
                        <button className="text-[10px] font-black text-brand-purple uppercase tracking-widest border border-brand-purple/30 px-3 py-1 rounded-full hover:bg-brand-purple/20 transition-all">Phase 1</button>
                    </div>
                    <div className="p-6 rounded-2xl bg-slate-930/50 border border-white/5 flex items-center justify-between group-hover:border-brand-purple/30 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-2 h-10 rounded-full bg-gradient-to-b from-brand-blue to-brand-purple" />
                            <div>
                                <p className="text-sm font-bold text-white tracking-tight">AR Reconciliation Refactor</p>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">AI Recommendation</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-lg font-black text-brand-green">+12.4</span>
                            <p className="text-[9px] font-black text-slate-500 uppercase">Impact Score</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinancialHealth;
