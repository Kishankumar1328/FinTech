import React from 'react';

const InsightCard = ({ insights }) => {
    if (!insights) return null;

    return (
        <div className="space-y-6">
            {/* Risk Explanation */}
            <div className="card card-hover p-6 animate-slide-up">
                <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                        <svg className="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-100 mb-2">What This Means</h3>
                        <p className="text-slate-300 leading-relaxed">{insights.risk_explanation}</p>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="card card-hover p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                        <svg className="w-6 h-6 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-100 mb-3">Action Steps</h3>
                        <ul className="space-y-2">
                            {insights.actions && insights.actions.map((action, index) => (
                                <li key={index} className="flex items-start space-x-2">
                                    <span className="text-primary-400 font-bold mt-1">•</span>
                                    <span className="text-slate-300">{action}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Recommendation */}
            <div className="card card-hover p-6 bg-gradient-to-br from-primary-900/30 to-primary-800/20 border-primary-500/30 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                        <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-primary-300 mb-2">Recommended Product</h3>
                        <p className="text-slate-300">{insights.recommendation}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InsightCard;
