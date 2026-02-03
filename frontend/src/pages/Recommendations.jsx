import React, { useState, useEffect } from 'react';
import {
    Lightbulb,
    ArrowRight,
    Zap,
    ShieldCheck,
    Target,
    TrendingUp,
    DollarSign,
    AlertCircle,
    Sparkles,
    ChevronRight,
    ChevronUp,
    CheckCircle2,
    Loader2
} from 'lucide-react';
import { recommendationService } from '../services/api';

const Recommendations = () => {
    const [loading, setLoading] = useState(true);
    const [executingId, setExecutingId] = useState(null);
    const [completedIds, setCompletedIds] = useState([]);
    const [recommendations, setRecommendations] = useState([]);

    useEffect(() => {
        const fetchRecommendations = async () => {
            setLoading(true);
            try {
                const response = await recommendationService.getRecommendations();
                setRecommendations(response);
            } catch (error) {
                console.error("Failed to fetch recommendations", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecommendations();
    }, []);

    const executeStrategy = (id) => {
        setExecutingId(id);
        setTimeout(() => {
            setExecutingId(null);
            setCompletedIds(prev => [...prev, id]);
        }, 2000);
    };

    const iconMap = {
        Zap: Zap,
        DollarSign: DollarSign,
        Target: Target
    };

    if (loading) {
        return (
            <div className="space-y-16 max-w-6xl mx-auto pb-12 animate-pulse">
                <div className="text-center space-y-4">
                    <div className="w-48 h-8 bg-white/5 mx-auto rounded-full" />
                    <div className="w-96 h-12 bg-white/5 mx-auto rounded-xl" />
                </div>
                <div className="space-y-10">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-64 bg-white/5 rounded-[3rem]" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-16 max-w-6xl mx-auto pb-12">
            <div className="text-center space-y-8">
                <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-[10px] font-black uppercase tracking-[0.2em]">
                    <Sparkles size={14} className="animate-spin-slow" />
                    <span>AI Strategy Engine</span>
                </div>
                <h1 className="text-5xl font-black text-white tracking-tighter shadow-brand-blue/10">C-Level Optimization Roadmap</h1>
                <p className="text-lg font-medium text-slate-500 max-w-2xl mx-auto leading-relaxed italic">
                    "Implementing these structural vectors could elevate your institutional health index by <span className="text-brand-green font-bold">+12.4 points</span> within Q2."
                </p>
            </div>

            <div className="space-y-10">
                {recommendations.map((rec) => {
                    const isCompleted = completedIds.includes(rec.id);
                    const isExecuting = executingId === rec.id;
                    const Icon = iconMap[rec.icon] || Lightbulb;

                    return (
                        <div key={rec.id} className={`card p-12 group card-${rec.color} hover:translate-y-[-4px] cursor-default relative overflow-hidden transition-all duration-500 ${isCompleted ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                            {isCompleted && (
                                <div className="absolute top-0 right-0 p-10 z-20">
                                    <div className="flex items-center gap-2 text-brand-green bg-brand-green/10 border border-brand-green/20 px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-widest shadow-lg">
                                        <CheckCircle2 size={16} /> Strategy Deployed
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-col lg:flex-row gap-16 relative text-left">
                                <div className="absolute -top-6 -right-6 opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none">
                                    <Icon size={120} className={`text-brand-${rec.color}`} />
                                </div>

                                <div className={`p-6 rounded-[2rem] bg-brand-${rec.color}/10 text-brand-${rec.color} border border-brand-${rec.color}/20 h-24 w-24 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform shrink-0`}>
                                    <Icon size={44} />
                                </div>

                                <div className="flex-1 space-y-8 text-left">
                                    <div className="flex flex-wrap items-center gap-6">
                                        <h3 className="text-2xl font-black text-white tracking-tight group-hover:text-brand-blue transition-colors leading-none">{rec.title}</h3>
                                        <span className={`badge badge-${rec.color}`}>{rec.category}</span>
                                    </div>
                                    <p className="text-base font-medium text-slate-400 leading-relaxed italic pr-20 group-hover:text-slate-200 transition-colors">
                                        "{rec.desc}"
                                    </p>

                                    <div className="flex flex-wrap gap-16 pt-4">
                                        <div className="space-y-3">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-none">Net Impact Projection</p>
                                            <div className="flex items-center gap-2">
                                                <ChevronUp size={20} className="text-brand-green" />
                                                <p className={`text-xl font-black text-brand-${rec.color} tracking-tight`}>{rec.impact}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-none">Complexity Level</p>
                                            <p className="text-xl font-black text-slate-400 tracking-tight">{rec.effort}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <button
                                        onClick={() => executeStrategy(rec.id)}
                                        disabled={isCompleted || isExecuting}
                                        className={`h-16 px-10 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-xl shadow-brand-${rec.color}/20 flex items-center gap-3 active:scale-95 disabled:grayscale disabled:opacity-50
                                            ${isExecuting ? 'bg-slate-800 text-white animate-pulse' :
                                                isCompleted ? 'bg-brand-green/20 text-brand-green border border-brand-green/30' :
                                                    `bg-brand-${rec.color} text-white hover:scale-105`}`}
                                    >
                                        {isExecuting ? (
                                            <>Deploying Pipeline <Loader2 size={20} className="animate-spin" /></>
                                        ) : isCompleted ? (
                                            <>Active In Production</>
                                        ) : (
                                            <>Execute Strategy <ArrowRight size={20} /></>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="card p-16 bg-gradient-to-br from-slate-900 to-slate-930 text-center space-y-10 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-brand-blue/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="w-20 h-20 rounded-3xl bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-brand-blue mx-auto relative z-10 group-hover:rotate-12 transition-transform shadow-xl shadow-brand-blue/10">
                        <TrendingUp size={40} />
                    </div>
                    <div className="space-y-4 relative z-10">
                        <h3 className="text-3xl font-black text-white tracking-tighter">Monte Carlo v4</h3>
                        <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">
                            Model composite effects across a 24-month horizon with recursive scenario stress.
                        </p>
                    </div>
                    <button className="btn-primary px-12 h-16 relative z-10 shadow-lg shadow-brand-blue/30 mx-auto group">
                        Run Simulation Deck <ChevronRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                <div className="card p-16 bg-brand-purple/5 border-brand-purple/20 text-center space-y-10 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-brand-purple/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="w-20 h-20 rounded-3xl bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple mx-auto relative z-10 group-hover:scale-110 transition-transform shadow-xl shadow-brand-purple/10">
                        <AlertCircle size={40} />
                    </div>
                    <div className="space-y-4 relative z-10">
                        <h3 className="text-3xl font-black text-white tracking-tighter">Strategic Gap Analysis</h3>
                        <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">
                            Analyze structural differences between your performance and regional Top 10th percentile.
                        </p>
                    </div>
                    <button className="btn-secondary px-12 h-16 relative z-10 border-brand-purple/30 text-brand-purple hover:bg-brand-purple/10 mx-auto group">
                        View Competitor Benchmarks <ChevronRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>

            <div className="flex flex-col items-center gap-6 py-10 opacity-30">
                <div className="h-px w-20 bg-white/10" />
                <div className="flex items-center gap-4 text-slate-600">
                    <ShieldCheck size={20} className="text-brand-green" />
                    <span className="text-[11px] font-black uppercase tracking-[0.4em]">Validated Strategic Invariants • Audit Compliant</span>
                </div>
            </div>
        </div>
    );
};

export default Recommendations;
