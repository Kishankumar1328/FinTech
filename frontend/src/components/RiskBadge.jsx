import React from 'react';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

const RiskBadge = ({ riskLevel = 'Medium' }) => {
    const configs = {
        'Low': {
            label: 'Institutional Grade',
            classes: 'bg-brand-green/10 text-brand-green border-brand-green/20 ring-4 ring-brand-green/5',
            icon: ShieldCheck
        },
        'Medium-Low': {
            label: 'Stable Range',
            classes: 'bg-brand-blue/10 text-brand-blue border-brand-blue/20 ring-4 ring-brand-blue/5',
            icon: ShieldCheck
        },
        'Medium': {
            label: 'Moderate Risk',
            classes: 'bg-brand-amber/10 text-brand-amber border-brand-amber/20 ring-4 ring-brand-amber/5',
            icon: ShieldAlert
        },
        'Medium-High': {
            label: 'Attention Required',
            classes: 'bg-brand-amber/20 text-brand-amber border-brand-amber/30 ring-4 ring-brand-amber/10 font-bold',
            icon: ShieldAlert
        },
        'High': {
            label: 'Critical Exposure',
            classes: 'bg-brand-red/10 text-brand-red border-brand-red/20 ring-4 ring-brand-red/5',
            icon: ShieldX
        }
    };

    const config = configs[riskLevel] || configs['Medium'];
    const Icon = config.icon;

    return (
        <div className={`
          px-4 py-2 rounded-2xl flex items-center gap-3 border shadow-2xl transition-all hover:scale-[1.05] cursor-default
          ${config.classes}
        `}>
            <Icon size={16} className="stroke-[2.5px]" />
            <span className="text-xs font-black uppercase tracking-widest">{config.label}</span>
        </div>
    );
};

export default RiskBadge;
