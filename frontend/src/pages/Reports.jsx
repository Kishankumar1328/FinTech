import React, { useState, useEffect } from 'react';
import {
    FileText,
    Download,
    Eye,
    Share2,
    Clock,
    TrendingUp,
    ShieldCheck,
    ChevronRight,
    Mail,
    Zap,
    Filter,
    Search,
    Sparkles
} from 'lucide-react';
import { reportService } from '../services/api';
import { ListSkeleton } from '../components/ui/Skeleton';

const Reports = () => {
    const [loading, setLoading] = useState(true);
    const [reports, setReports] = useState([]);

    useEffect(() => {
        const fetchReports = async () => {
            setLoading(true);
            try {
                const response = await reportService.getReports();
                setReports(response);
            } catch (error) {
                console.error("Failed to fetch reports", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    if (loading && reports.length === 0) {
        return (
            <div className="space-y-12 pb-12">
                <div className="flex justify-between items-end pb-8">
                    <div className="space-y-4 text-left">
                        <div className="w-64 h-8 bg-white/5 rounded-xl animate-pulse" />
                        <div className="w-96 h-4 bg-white/5 rounded-xl animate-pulse" />
                    </div>
                </div>
                <ListSkeleton count={5} />
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-brand-blue to-cyan-400 flex items-center justify-center shadow-xl shadow-brand-blue/20">
                        <FileText className="text-white" size={32} />
                    </div>
                    <div className="text-left">
                        <h1 className="text-4xl font-black text-white tracking-tight">Report Intelligence</h1>
                        <p className="text-sm font-medium text-slate-500 mt-2">Board-ready financial intelligence generated through real-time synthesis.</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex bg-slate-900 border border-white/5 p-1 rounded-xl">
                        <button className="p-2 text-slate-500 hover:text-white transition-colors"><Filter size={18} /></button>
                        <button className="p-2 text-slate-500 hover:text-white transition-colors"><Search size={18} /></button>
                    </div>
                    <button className="btn-primary">
                        <Zap size={18} /> Generate Q1 Archive
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 card p-0 overflow-hidden bg-slate-900/40 border-white/5">
                    <div className="p-10 border-b border-white/5 bg-gradient-to-r from-slate-900/60 to-transparent flex items-center justify-between">
                        <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] leading-none">Management Archive</h3>
                        <span className="text-[10px] font-black text-brand-blue uppercase tracking-widest">{reports.length} Items Found</span>
                    </div>
                    <div className="divide-y divide-white/5">
                        {reports.map((report, i) => (
                            <div key={i} className="flex items-center justify-between p-10 hover:bg-white/[0.02] transition-all group cursor-default relative">
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-brand-blue transition-all" />
                                <div className="flex items-center gap-10 text-left">
                                    <div className={`p-4 bg-brand-${report.color}/10 border border-brand-${report.color}/20 text-brand-${report.color} group-hover:scale-110 transition-transform rounded-2xl shadow-lg`}>
                                        <FileText size={24} />
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-bold text-white tracking-tight group-hover:text-white transition-colors leading-none mb-3">{report.name}</h4>
                                        <div className="flex items-center gap-5">
                                            <span className="text-xs font-black uppercase tracking-widest text-slate-500 mono">{report.date}</span>
                                            <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                                            <span className={`badge badge-${report.color}`}>{report.type}</span>
                                            <span className="text-[10px] font-bold text-slate-700">{report.size}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <button className="p-3 text-slate-500 hover:text-brand-blue hover:bg-brand-blue/10 rounded-xl transition-all opacity-0 group-hover:opacity-100">
                                        <Eye size={20} />
                                    </button>
                                    <button className="h-12 px-6 text-xs font-black uppercase tracking-widest text-slate-400 border border-white/10 hover:border-brand-blue hover:text-brand-blue hover:bg-brand-blue/5 transiton-all rounded-2xl flex items-center gap-2">
                                        <Download size={16} /> Download
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-10 text-left">
                    <div className="card p-10 bg-slate-900/60 border-brand-blue/20">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] mb-12 flex items-center gap-2">
                            <TrendingUp size={16} className="text-brand-blue" /> Archive Statistics
                        </h3>
                        <div className="space-y-10">
                            {[
                                { label: 'Avg Generation', value: '18.4s', icon: Clock, color: 'blue' },
                                { label: 'Audit Verification', value: '4,280+', icon: ShieldCheck, color: 'green' },
                                { label: 'Encryption Tier', value: 'L-Level 4', icon: Zap, color: 'purple' }
                            ].map((stat, i) => (
                                <div key={i} className="flex items-center justify-between group cursor-default">
                                    <div className="flex items-center gap-4 text-slate-400 group-hover:text-slate-200 transition-colors">
                                        <div className={`p-2 rounded-xl bg-brand-${stat.color}/10 text-brand-${stat.color}`}>
                                            <stat.icon size={18} />
                                        </div>
                                        <span className="text-sm font-bold tracking-tight">{stat.label}</span>
                                    </div>
                                    <span className="text-lg font-black text-white mono">{stat.value}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-14 p-6 rounded-2xl bg-white/[0.02] border border-white/5 relative group overflow-hidden">
                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-100 transition-opacity">
                                <Sparkles size={24} className="text-brand-purple" />
                            </div>
                            <p className="text-xs font-medium text-slate-500 leading-relaxed italic pr-6 group-hover:text-slate-300 transition-colors">
                                "Our engine utilizes GAAP protocols for standardized institutional reporting and real-time equity evaluation."
                            </p>
                        </div>
                    </div>

                    <button className="w-full card p-10 bg-gradient-to-br from-brand-purple/20 to-brand-blue/20 border-brand-purple/30 text-left group overflow-hidden relative">
                        <div className="absolute -top-10 -right-10 text-brand-purple opacity-10 group-hover:opacity-20 transition-opacity group-hover:scale-110 transition-transform">
                            <Mail size={160} />
                        </div>
                        <div className="relative z-10 text-left">
                            <h4 className="text-lg font-black text-white tracking-tight mb-3">Automated Pipeline</h4>
                            <p className="text-sm font-medium text-slate-400 leading-relaxed pr-10">Configure periodic board briefing delivery for stakeholder oversight.</p>
                            <div className="mt-10 flex items-center gap-3 text-brand-purple font-black text-xs uppercase tracking-[0.2em] group-hover:translate-x-2 transition-all">
                                <span>Initiate Dispatch Pipeline</span>
                                <ChevronRight size={16} />
                            </div>
                        </div>
                    </button>
                </div>
            </div>

            <div className="card p-14 flex flex-col md:flex-row items-center justify-between gap-16 border-white/5 bg-slate-900/40 text-left">
                <div className="flex items-center gap-10">
                    <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center text-white shadow-2xl shadow-brand-blue/30 group-hover:scale-110 transition-transform">
                        <Share2 size={36} />
                    </div>
                    <div className="space-y-3 text-center md:text-left">
                        <h3 className="text-2xl font-black text-white tracking-tight">External Stakeholder Tunnel</h3>
                        <p className="text-base font-medium text-slate-500 leading-none">Generate a 24-hour read-only institutional link for external auditing.</p>
                    </div>
                </div>
                <button className="btn-primary h-16 px-12 text-sm font-black uppercase tracking-widest shadow-xl shadow-brand-blue/20">
                    Create Secure Access
                </button>
            </div>

            <div className="flex flex-col items-center gap-6 py-10 opacity-40">
                <div className="flex items-center gap-4 text-slate-600">
                    <ShieldCheck size={18} />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">IMPRINT VERIFIED • TIMESTAMP RECORDED • SEC-READY</span>
                </div>
            </div>
        </div>
    );
};

export default Reports;
