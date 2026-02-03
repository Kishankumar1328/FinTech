import React from 'react';

const AssumptionsCard = ({ assumptions, timestamp }) => {
    if (!assumptions || assumptions.length === 0) return null;

    return (
        <div className="card p-6 bg-slate-800/30 border-slate-600/30 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                    <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-300 mb-3">Assumptions & Transparency</h3>
                    <ul className="space-y-2">
                        {assumptions.map((assumption, index) => (
                            <li key={index} className="flex items-start space-x-2 text-sm text-slate-400">
                                <span className="text-slate-500 mt-1">•</span>
                                <span>{assumption}</span>
                            </li>
                        ))}
                    </ul>
                    {timestamp && (
                        <p className="mt-4 text-xs text-slate-500">
                            Assessment generated: {new Date(timestamp).toLocaleString()}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AssumptionsCard;
