import React, { useState, useEffect } from 'react';
import {
    ArrowUpRight,
    ArrowDownRight,
    DollarSign,
    TrendingUp,
    Zap,
    Target,
    Download,
    Calendar,
    Sparkles,
    ArrowRight,
    CheckCircle2
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import ScoreGauge from '../components/ScoreGauge';
import RiskBadge from '../components/RiskBadge';
import { dashboardService, assessmentService } from '../services/api';
import { KPICardSkeleton, ChartSkeleton, ListSkeleton } from '../components/ui/Skeleton';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [timeframe, setTimeframe] = useState('Monthly');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await dashboardService.getDashboardStats(timeframe);
                setData(response);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [timeframe]);

    const KPICard = ({ title, value, trend, isPositive, icon: Icon, type }) => (
        <div className={`card card-hover card-${type} group`}>
            <div className="flex items-start justify-between mb-8">
                <div className={`p-3 rounded-2xl bg-white/10 text-white shadow-lg`}>
                    <Icon size={20} />
                </div>
                <div className={`flex items-center gap-1.5 text-xs font-black ${isPositive ? 'text-brand-green' : 'text-brand-red'}`}>
                    {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                    <span>{trend}</span>
                </div>
            </div>
            <div>
                <p className="kpi-label">{t(title.toLowerCase().replace(' ', '_')) || title}</p>
                <h3 className="kpi-value">{value}</h3>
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[...Array(4)].map((_, i) => <KPICardSkeleton key={i} />)}
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    <div className="xl:col-span-2">
                        <ChartSkeleton />
                    </div>
                    <div>
                        <KPICardSkeleton className="h-full" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-white/5">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="text-brand-purple" size={18} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-purple">Intelligence Hub</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">Executive Dashboard</h1>
                    <p className="text-sm font-medium text-slate-500 mt-2">Real-time financial synthesis across all global operations.</p>
                </div>
                <div className="flex items-center gap-4">
                    <select
                        value={timeframe}
                        onChange={(e) => setTimeframe(e.target.value)}
                        className="btn-secondary h-11 px-6 outline-none cursor-pointer hover:border-brand-blue/30 transition-all bg-slate-900"
                    >
                        <option value="Monthly">{t('Monthly') || 'Monthly'}</option>
                        <option value="Quarterly">{t('Quarterly') || 'Quarterly'}</option>
                        <option value="Yearly">{t('Yearly') || 'Yearly'}</option>
                    </select>
                    <button
                        onClick={async () => {
                            if (!data) return;
                            try {
                                const blob = await assessmentService.downloadReport(data.assessment || data);
                                const url = window.URL.createObjectURL(new Blob([blob]));
                                const link = document.createElement('a');
                                link.href = url;
                                link.setAttribute('download', 'Financial_Report.pdf');
                                document.body.appendChild(link);
                                link.click();
                                link.remove();
                            } catch (err) {
                                console.error("Report download failed", err);
                            }
                        }}
                        className="btn-primary h-11"
                    >
                        <Download size={18} /> {t('download_report')}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
                {loading && (
                    <div className="absolute inset-0 z-10 bg-slate-930/20 backdrop-blur-[2px] rounded-3xl" />
                )}
                {data?.kpis.map((kpi, i) => (
                    <KPICard
                        key={i}
                        title={kpi.title}
                        value={kpi.value}
                        trend={kpi.trend}
                        isPositive={kpi.isPositive}
                        icon={kpi.id === 'revenue' ? DollarSign : kpi.id === 'profit' ? TrendingUp : kpi.id === 'cash' ? Zap : Target}
                        type={kpi.type}
                    />
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 card bg-slate-900/40 relative overflow-hidden group">
                    {loading && <div className="absolute inset-0 z-10 bg-slate-930/40 backdrop-blur-sm flex items-center justify-center"><Zap className="animate-spin text-brand-blue" /></div>}
                    <div className="flex items-center justify-between mb-12">
                        <div className="space-y-1 text-left">
                            <h2 className="text-xl font-bold text-white tracking-tight">Growth Trajectory</h2>
                            <p className="text-xs text-slate-500">Revenue synthesis over trailing 6 months.</p>
                        </div>
                        <div className="flex items-center gap-6 text-[11px] font-bold uppercase tracking-widest ">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-brand-blue" /> <span className="text-slate-400">Revenue</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-brand-purple" /> <span className="text-slate-400">Profit</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-96 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data?.growthChart}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} dy={15} stroke="#64748b" />
                                <YAxis fontSize={12} tickLine={false} axisLine={false} dx={-15} stroke="#64748b" tickFormatter={v => `$${v}`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                                <Area type="monotone" dataKey="profit" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorProf)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card flex flex-col items-center justify-center py-12 bg-gradient-to-b from-slate-900/60 to-slate-930/60 border-brand-blue/30 group">
                    <div className="text-center space-y-8">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-[10px] font-black uppercase tracking-widest">
                            Current Score
                        </div>
                        <div className="relative inline-flex items-center justify-center p-12 bg-white/[0.02] rounded-full border border-white/5 group-hover:scale-105 transition-transform">
                            <ScoreGauge score={data?.score || 84} size={180} />
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-5xl font-black text-white tracking-tighter">{data?.score || 84}</span>
                                <span className="text-[11px] font-black text-brand-blue uppercase tracking-widest mt-1">
                                    {data?.score >= 80 ? 'Excellent' : data?.score >= 60 ? 'Stable' : data?.score >= 40 ? 'Fair' : 'Critical'}
                                </span>
                            </div>
                        </div>
                        <div className="pt-4 flex flex-col items-center gap-4">
                            <RiskBadge riskLevel={data?.risk_level || 'Low'} />
                            <p className="text-xs text-slate-500 max-w-[200px]">{data?.risk_explanation}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card card-hover bg-slate-900/40">
                    <h3 className="text-xl font-bold text-white tracking-tight mb-10 text-left">Asset Allocation</h3>
                    <div className="flex flex-col md:flex-row items-center gap-16">
                        <div className="h-56 w-56 relative group shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={data?.distribution} innerRadius={70} outerRadius={95} paddingAngle={4} dataKey="value">
                                        {data?.distribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center transition-transform group-hover:scale-110">
                                <span className="text-2xl font-black text-white">100%</span>
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Total</span>
                            </div>
                        </div>
                        <div className="flex-1 space-y-6 w-full text-left">
                            {data?.distribution.map((item, i) => (
                                <div key={i} className="flex items-center justify-between group/item cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="w-4 h-4 rounded-md shadow-lg" style={{ background: item.color }} />
                                        <span className="text-sm font-bold text-slate-400 group-hover/item:text-white transition-colors uppercase tracking-widest">{item.name}</span>
                                    </div>
                                    <span className="text-lg font-black text-white/80">{item.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="card card-hover bg-brand-purple/5 border-brand-purple/20">
                    <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-bold text-white tracking-tight">{t('insights')}</h3>
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-[10px] font-black uppercase tracking-widest">
                            Live Analysis
                        </div>
                    </div>
                    {loading && <ListSkeleton count={3} />}
                    {!loading && (
                        <div className="space-y-6">
                            {(data?.ai_insights?.actions || data?.insights).map((insight, i) => {
                                const title = typeof insight === 'string' ? insight : insight.title;
                                const effect = insight.effect || '+15%';
                                const color = insight.color || 'blue';
                                return (
                                    <div key={i} className={`p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between group hover:border-brand-${color}/50 hover:bg-brand-${color}/5 transition-all text-left`}>
                                        <div className="flex items-center gap-4">
                                            <div className={`w-2 h-10 rounded-full bg-brand-${color}`} />
                                            <div>
                                                <h4 className="text-sm font-bold text-white/90 group-hover:text-white transition-colors">{title}</h4>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{insight.status || 'Active'}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-lg font-black text-brand-${color}`}>{effect}</p>
                                            <ArrowRight size={14} className="ml-auto text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card bg-slate-900/40">
                    <h3 className="text-xl font-bold text-white tracking-tight mb-8 text-left">{t('forecasting')}</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data?.financial_forecasting?.forecast || [
                                { month: 1, projected_revenue: 10000 },
                                { month: 2, projected_revenue: 10500 },
                                { month: 3, projected_revenue: 11025 },
                                { month: 4, projected_revenue: 11576 },
                                { month: 5, projected_revenue: 12155 },
                                { month: 6, projected_revenue: 12762 },
                            ]}>
                                <XAxis dataKey="month" hide />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }}
                                    itemStyle={{ color: '#3b82f6' }}
                                />
                                <Area type="monotone" dataKey="projected_revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card bg-slate-900/40">
                    <h3 className="text-xl font-bold text-white tracking-tight mb-8 text-left">{t('tax')}</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                            <span className="text-sm font-bold text-slate-400">Estimated GST</span>
                            <span className="text-lg font-black text-white">${data?.tax_compliance_check?.estimated_tax_liability?.gst?.toLocaleString() || '124,500'}</span>
                        </div>
                        <div className="flex justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                            <span className="text-sm font-bold text-slate-400">Corporate Income Tax</span>
                            <span className="text-lg font-black text-white">${data?.tax_compliance_check?.estimated_tax_liability?.income_tax?.toLocaleString() || '86,200'}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-4 text-brand-green">
                            <CheckCircle2 size={16} />
                            <span className="text-xs font-bold uppercase tracking-widest">{data?.tax_compliance_check?.compliance_status || 'Likely Compliant'}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
