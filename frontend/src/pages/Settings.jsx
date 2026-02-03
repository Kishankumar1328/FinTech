import React, { useState, useEffect } from 'react';
import {
    Building2,
    Globe,
    Bell,
    Lock,
    ShieldCheck,
    Save,
    ChevronRight,
    Database,
    Key,
    CreditCard,
    User,
    Zap,
    Sparkles,
    ArrowRight
} from 'lucide-react';
import { settingsService } from '../services/api';
import { KPICardSkeleton } from '../components/ui/Skeleton';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('Business');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchSettings = async () => {
            setLoading(true);
            try {
                const response = await settingsService.getSettings();
                setData(response);
            } catch (error) {
                console.error("Failed to fetch settings", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const SectionTitle = ({ icon: Icon, title, subtitle, color = 'brand-blue' }) => (
        <div className="flex gap-6 mb-10 group">
            <div className={`w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-brand-${color.split('-')[1] || color} shadow-xl group-hover:scale-110 transition-transform`}>
                <Icon size={24} />
            </div>
            <div>
                <h3 className="text-xl font-black text-white leading-none tracking-tight">{title}</h3>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-2.5">{subtitle}</p>
            </div>
        </div>
    );

    const Toggle = ({ label, desc, enabled }) => (
        <div className="flex items-center justify-between p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-blue/30 transition-all cursor-pointer group">
            <div>
                <h4 className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{label}</h4>
                <p className="text-[10px] font-medium text-slate-500 mt-1">{desc}</p>
            </div>
            <div className={`w-12 h-6 rounded-full p-1 transition-all ${enabled ? 'bg-brand-blue' : 'bg-slate-800'}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-0'} shadow-lg`} />
            </div>
        </div>
    );

    const tabs = [
        { id: 'Business', icon: Building2, color: 'brand-blue' },
        { id: 'Security', icon: Lock, color: 'brand-red' },
        { id: 'Billing', icon: CreditCard, color: 'brand-purple' },
        { id: 'Data Pipeline', icon: Database, color: 'brand-teal' },
        { id: 'Alerts', icon: Bell, color: 'brand-amber' }
    ];

    if (loading && !data) {
        return (
            <div className="space-y-12 pb-12">
                <div className="flex justify-between items-end pb-8">
                    <div className="space-y-4 text-left">
                        <KPICardSkeleton className="w-64 h-8" />
                        <KPICardSkeleton className="w-96 h-4" />
                    </div>
                </div>
                <div className="flex gap-12">
                    <div className="w-72 space-y-4">
                        <KPICardSkeleton className="h-14" />
                        <KPICardSkeleton className="h-14" />
                        <KPICardSkeleton className="h-14" />
                    </div>
                    <div className="flex-1">
                        <KPICardSkeleton className="h-96" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/5">
                <div className="text-left">
                    <div className="flex items-center gap-2 mb-3">
                        <Database className="text-brand-blue" size={20} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-blue">Core Infrastructure</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">System Architecture</h1>
                    <p className="text-sm font-medium text-slate-500 mt-2">Manage global identity, encryption layers, and strategic data pipelines.</p>
                </div>
                <button className="btn-primary h-14 px-10 shadow-xl shadow-brand-blue/20 group">
                    <Save size={18} className="group-hover:rotate-12 transition-transform" />
                    <span className="uppercase tracking-widest text-xs font-black">Save Configuration</span>
                </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-12 text-left">
                <div className="lg:w-72 space-y-3">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                                w-full flex items-center justify-between px-6 py-4 rounded-2xl text-[13px] font-bold transition-all group
                                ${activeTab === tab.id
                                    ? `bg-${tab.color}/10 text-white border border-${tab.color}/20 shadow-lg`
                                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'}
                            `}
                        >
                            <div className="flex items-center gap-4">
                                <tab.icon size={18} className={activeTab === tab.id ? `text-${tab.color}` : 'group-hover:text-slate-300'} />
                                <span>{tab.id}</span>
                            </div>
                            {activeTab === tab.id && <div className={`w-1.5 h-1.5 rounded-full bg-${tab.color} animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]`} />}
                        </button>
                    ))}

                    <div className="mt-12 p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-930 border border-white/5 relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 w-24 h-24 bg-brand-purple/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Architecture Rank</h4>
                        <div className="flex items-center gap-3">
                            <div className="text-2xl font-black text-white">{data?.infrastructure.tier}</div>
                            <div className="badge badge-purple">{data?.infrastructure.status}</div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 space-y-10">
                    {activeTab === 'Business' && (
                        <div className="card p-10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-blue/5 rounded-full blur-[120px] pointer-events-none" />
                            <SectionTitle icon={Building2} title="Legal Identity" subtitle="Entity Registration & Institutional Operations" color="brand-blue" />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] ml-1">Registered Institutional Name</label>
                                    <input type="text" className="input-field h-14 text-sm font-bold bg-slate-930/50" defaultValue={data?.business.name} />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] ml-1">Tax ID / EIN Verification</label>
                                    <input type="text" className="input-field h-14 text-sm font-bold bg-slate-930/50" defaultValue={data?.business.tax_id} />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] ml-1">Core Sector Taxonomy</label>
                                    <div className="relative">
                                        <select className="input-field h-14 text-sm font-bold bg-slate-930/50 appearance-none pr-12">
                                            <option>{data?.business.sector}</option>
                                            <option>SaaS - Data Systems (5112)</option>
                                        </select>
                                        <ChevronRight size={18} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-500 pointer-events-none" />
                                    </div>
                                </div>
                                <div className="flex flex-col justify-end items-end pr-4">
                                    <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] italic mb-2">Compliance Rating</p>
                                    <div className="flex items-center gap-3 px-4 py-2 bg-brand-green/10 text-brand-green border border-brand-green/20 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-brand-green/10">
                                        <ShieldCheck size={14} /> Verified Audit Grade {data?.business.compliance_grade}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-16 pt-16 border-t border-white/5">
                                <SectionTitle icon={User} title="Access Principal" subtitle="Administrative Authentication & Payout Authority" color="brand-purple" />
                                <div className="flex items-center gap-6 p-6 rounded-[2rem] bg-slate-930/80 border border-white/5 group-hover:border-brand-purple/20 transition-all shadow-xl">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center text-lg font-black text-white shadow-2xl">{data?.principal.initials}</div>
                                    <div className="flex-1 text-left">
                                        <h4 className="text-lg font-black text-white tracking-tight">{data?.principal.name}</h4>
                                        <p className="text-[10px] font-black text-slate-500 mt-1 uppercase tracking-widest leading-none">{data?.principal.role}</p>
                                    </div>
                                    <button className="btn-secondary h-12 px-6 text-[10px] uppercase font-black tracking-widest hover:bg-brand-purple hover:text-white transition-all">Relinquish Role</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Security' && (
                        <div className="card p-10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-red/5 rounded-full blur-[120px] pointer-events-none" />
                            <SectionTitle icon={Lock} title="Infrastructure Hardening" subtitle="Encryption Tiers & Zero-Trust Synchronization" color="brand-red" />
                            <div className="space-y-4 relative z-10">
                                <Toggle
                                    label="Multi-Factor Auth (Institutional v4)"
                                    desc="Mandatory hardware security keys (FIDO2) or biometric TOTP for all access."
                                    enabled={data?.infrastructure.mfa_enabled}
                                />
                                <Toggle
                                    label="Automated Session Persistence"
                                    desc="Force terminate inactive architectural states after 30 minutes of zero-input."
                                    enabled={data?.infrastructure.session_persistence}
                                />
                                <Toggle
                                    label="Global IP Armoring"
                                    desc="Restrict system ingestion exclusively to verified corporate CIDR ranges."
                                    enabled={data?.infrastructure.ip_armoring}
                                />
                            </div>

                            <div className="mt-16 pt-16 border-t border-white/5 relative z-10">
                                <SectionTitle icon={Key} title="Cryptographic Vault" subtitle="Master Key Management & AES-256 Rotation" color="brand-amber" />
                                <div className="flex items-center justify-between p-8 rounded-[2rem] bg-slate-930/80 border border-white/5 group/key cursor-pointer hover:border-brand-amber/40 hover:bg-brand-amber/5 transition-all shadow-xl">
                                    <div className="flex items-center gap-6">
                                        <div className="w-14 h-14 bg-brand-amber/10 text-brand-amber group-hover/key:scale-110 transition-transform rounded-2xl flex items-center justify-center border border-brand-amber/20 shadow-lg">
                                            <ShieldCheck size={28} />
                                        </div>
                                        <div>
                                            <h4 className="text-base font-black text-white uppercase tracking-tight">Active Encryption Matrix</h4>
                                            <p className="text-[10px] font-black text-slate-500 mt-1 uppercase tracking-widest">Rotated 4 days ago • Protocol v12.4 Armored</p>
                                        </div>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-slate-700 group-hover/key:text-brand-amber group-hover/key:bg-brand-amber/10 transition-all">
                                        <ChevronRight size={24} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab !== 'Business' && activeTab !== 'Security' && (
                        <div className="card p-28 flex flex-col items-center justify-center text-center space-y-10 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/5 to-brand-blue/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="w-20 h-20 rounded-[2rem] bg-slate-930 border border-white/5 flex items-center justify-center text-slate-800 shadow-2xl group-hover:scale-110 transition-transform relative z-10">
                                <Zap size={40} className="group-hover:text-brand-purple transition-colors" />
                            </div>
                            <div className="space-y-4 relative z-10">
                                <p className="text-xl font-black text-white tracking-tight uppercase">Advanced Feature Tier Blocked</p>
                                <p className="text-sm font-medium text-slate-500 max-w-sm leading-relaxed italic mx-auto">
                                    Your current organization status does not grant write access to Billing or Data Pipeline architecture.
                                </p>
                            </div>
                            <button className="btn-primary h-14 px-12 relative z-10 shadow-2xl shadow-brand-purple/20">
                                <Sparkles size={18} />
                                <span className="uppercase tracking-widest text-xs font-black">Upgrade Architecture Rank</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col items-center gap-6 py-10 opacity-30 mt-10">
                <div className="flex items-center gap-4 text-slate-600">
                    <Globe size={18} />
                    <span className="text-[10px] font-black uppercase tracking-[0.5em]">PLATFORM VERSION: 14.8.0-PRO • FED-READY ENCRYPTION</span>
                </div>
            </div>
        </div>
    );
};

export default Settings;
