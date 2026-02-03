import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const MetricsChart = ({ metrics }) => {
    const data = [
        {
            name: 'Profit Margin',
            value: (metrics.net_profit_margin * 100).toFixed(2),
            benchmark: 15,
        },
        {
            name: 'Current Ratio',
            value: metrics.current_ratio.toFixed(2),
            benchmark: 1.5,
        },
        {
            name: 'Debt/Equity',
            value: metrics.debt_to_equity.toFixed(2),
            benchmark: 1.0,
        },
    ];

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
                    <p className="text-slate-100 font-semibold">{payload[0].payload.name}</p>
                    <p className="text-primary-400">Your Value: {payload[0].value}</p>
                    {payload[1] && <p className="text-slate-400">Industry Avg: {payload[1].value}</p>}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="value" fill="#0ea5e9" name="Your Business" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="benchmark" fill="#64748b" name="Industry Average" radius={[8, 8, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default MetricsChart;
