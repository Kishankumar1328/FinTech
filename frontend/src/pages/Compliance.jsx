import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    AlertTriangle,
    CheckCircle,
    Clock,
    FileCheck,
    Zap,
    ChevronRight,
    Info,
    History,
    Lock,
    ArrowRight
} from 'lucide-react';
import { complianceService } from '../services/api';
import { KPICardSkeleton, ListSkeleton } from '../components/ui/Skeleton';

const Compliance = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchCompliance = async () => {
            setLoading(true);
            try {
                const response = await complianceService.getComplianceStatus();
                setData(response);
            } catch (error) {
                console.error("Failed to fetch compliance data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCompliance();
    }, []);

    const iconMap = {
        CheckCircle: CheckCircle,
        Clock: Clock,
        AlertTriangle: AlertTriangle,
        Lock: Lock
    };

    if (loading && !data) {
        return (
            <div className="space-y-12 pb-12">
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
                <KPICardSkeleton className="h-96" />
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-brand-teal to-brand-blue flex items-center justify-center shadow-xl shadow-brand-teal/20">
                        <ShieldCheck className="text-white" size={32} />
                    </div>
                    <div className="text-left">
                        <h1 className="text-4xl font-black text-white tracking-tight">Compliance & Regulatory</h1>
                        <p className="text-sm font-medium text-slate-500 mt-2">Real-time monitoring of global tax liabilities and regulatory filings.</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button className="btn-secondary">
                        <History size={18} /> Audit Archive
                    </button>
                    <button className="btn-primary">
                        <Zap size={18} /> Run Pre-Audit
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-left">
                {data?.stats.map((stat, i) => (
                    <div key={i} className={`card card-hover card-${stat.color.split('-')[1]} group`}>
                        <p className="kpi-label">{stat.label}</p>
                        <div className="flex items-end justify-between">
                            <h3 className="kpi-value">{stat.value}</h3>
                            <div className={`px-3 py-1 rounded-full bg-${stat.color}/10 border border-${stat.color}/20 text-${stat.color} text-[9px] font-black uppercase tracking-widest`}>
                                Verified
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card p-0 overflow-hidden bg-slate-900/40 border-white/5 text-left">
                <div className="p-10 border-b border-white/5 bg-gradient-to-r from-slate-900/60 to-transparent flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 text-brand-blue flex items-center justify-center">
                            <FileCheck size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white tracking-tight leading-none">Global Filing Ledger</h3>
                            <p className="text-xs text-slate-600 mt-2 font-medium tracking-wide uppercase">Fiscal Year 2025-26 Active</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse" /> Live Monitoring
                    </div>
                </div>

                <div className="divide-y divide-white/5">
                    {data?.filings.map((filing, i) => {
                        const Icon = iconMap[filing.icon] || Info;
                        return (
                            <div key={i} className="flex flex-col lg:flex-row lg:items-center justify-between p-10 hover:bg-white/[0.02] transition-all group cursor-default relative">
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-brand-blue/30 transition-all" />
                                <div className="flex items-start gap-10">
                                    <div className={`mt-1 w-14 h-14 bg-${filing.color}/5 text-${filing.color} border border-${filing.color}/10 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                                        <Icon size={28} />
                                    </div>
                                    <div className="space-y-3">
                                        <h4 className="text-lg font-bold text-white tracking-tight group-hover:text-brand-blue transition-colors">{filing.name}</h4>
                                        <div className="flex items-center gap-4">
                                            <span className="badge badge-blue">{filing.type}</span>
                                            <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                                            <span className={`text-xs font-black uppercase tracking-widest text-${filing.color}`}>{filing.status}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 lg:mt-0 flex flex-col lg:items-end gap-2">
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Regulatory Target</span>
                                    <span className="text-lg font-black text-white/40 group-hover:text-white transition-colors">{filing.date}</span>
                                    <button className="flex items-center gap-2 text-[10px] font-black text-brand-blue uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-all mt-4 hover:translate-x-1">
                                        Manage Item <ChevronRight size={14} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10 text-left">
                <div className="xl:col-span-2 card p-14 bg-gradient-to-br from-brand-blue/10 to-brand-green/10 border-brand-green/20 flex flex-col md:flex-row items-center gap-16 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-brand-green/5 rounded-full blur-[100px]" />
                    <div className="relative z-10 w-24 h-24 rounded-3xl border-2 border-brand-green/20 flex items-center justify-center bg-slate-900 shadow-2xl group-hover:scale-110 transition-transform">
                        <ShieldCheck size={48} className="text-brand-green" />
                    </div>
                    <div className="flex-1 space-y-5 text-center md:text-left relative z-10">
                        <h3 className="text-2xl font-black text-white tracking-tight">Audit Stability Score: {data?.stabilityScore}%</h3>
                        <p className="text-sm font-medium text-slate-400 leading-relaxed italic pr-12">
                            "Automated reconciliation cycles are performing with 100% precision. Institutional exposure to manual filing error is currently zero."
                        </p>
                        <div className="pt-6">
                            <button className="btn-primary px-10 h-14">
                                <Zap size={20} /> Optimization Suite
                            </button>
                        </div>
                    </div>
                </div>

                <div className="card p-10 border-brand-blue/20 bg-brand-blue/5 group hover:translate-y-[-4px] transition-all">
                    <div className="flex items-center gap-4 mb-10 text-brand-blue">
                        <Info size={24} />
                        <h4 className="text-base font-black uppercase tracking-[0.2em]">Global Monitor</h4>
                    </div>
                    <div className="space-y-10">
                        <p className="text-sm font-medium text-slate-400 leading-relaxed pr-6 italic group-hover:text-slate-300 transition-colors">
                            New regulatory hardware requirements for inventory credit taking effect in <span className="text-brand-blue font-bold underline underline-offset-8">14 days</span>.
                        </p>
                        <div className="p-6 rounded-2xl bg-slate-900/80 border border-brand-blue/20 shadow-xl">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Simulated Impact</p>
                            <p className="text-2xl font-black text-brand-green tracking-tight">{data?.potentialYield} Potential Yield</p>
                        </div>
                        <button className="w-full h-12 flex items-center justify-between text-xs font-black text-brand-blue hover:text-white hover:bg-brand-blue transition-all px-6 rounded-xl border border-brand-blue/30 group">
                            <span className="uppercase tracking-widest">View Detailed Briefing</span>
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Compliance;
