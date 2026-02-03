import React from 'react';

const ScoreBreakdown = ({ breakdown }) => {
    if (!breakdown) return null;

    const getProgressColor = (score, weight) => {
        const percentage = (score / weight) * 100;
        if (percentage >= 80) return 'bg-success-500';
        if (percentage >= 50) return 'bg-warning-500';
        return 'bg-danger-500';
    };

    const metrics = [
        { key: 'net_profit_margin', label: 'Profitability', icon: '💰' },
        { key: 'current_ratio', label: 'Liquidity', icon: '💧' },
        { key: 'debt_to_equity', label: 'Solvency', icon: '⚖️' },
        { key: 'operating_cash_flow', label: 'Cash Flow', icon: '💵' }
    ];

    return (
        <div className="card p-6 animate-slide-up">
            <h3 className="text-2xl font-bold text-slate-100 mb-6">Score Breakdown</h3>
            <p className="text-slate-400 mb-6">See exactly how your score was calculated:</p>

            <div className="space-y-6">
                {metrics.map(({ key, label, icon }) => {
                    const data = breakdown[key];
                    if (!data) return null;

                    const percentage = (data.score / data.weight) * 100;

                    return (
                        <div key={key} className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <span className="text-2xl">{icon}</span>
                                    <span className="text-slate-200 font-semibold">{label}</span>
                                </div>
                                <span className="text-slate-300 font-mono">
                                    {data.score}/{data.weight} points
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full bg-slate-700/50 rounded-full h-3 overflow-hidden">
                                <div
                                    className={`h-full ${getProgressColor(data.score, data.weight)} transition-all duration-1000 ease-out rounded-full`}
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>

                            {/* Reason */}
                            <p className="text-sm text-slate-400 italic">{data.reason}</p>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 pt-6 border-t border-slate-700">
                <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-slate-200">Total Score</span>
                    <span className="text-2xl font-bold gradient-text">
                        {Object.values(breakdown).reduce((sum, item) => sum + item.score, 0)}/100
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ScoreBreakdown;
