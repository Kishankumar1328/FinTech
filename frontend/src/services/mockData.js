export const mockDashboardData = {
    kpis: [
        { id: 'revenue', title: 'Total Revenue', value: '$12.8M', trend: '+14.2%', isPositive: true, type: 'blue' },
        { id: 'profit', title: 'Net Profit', value: '$2.4M', trend: '+2.1%', isPositive: true, type: 'purple' },
        { id: 'cash', title: 'Cash Balance', value: '$4.2M', trend: '-4.5%', isPositive: false, type: 'teal' },
        { id: 'performance', title: 'Performance Index', value: '94.8%', trend: '+0.8%', isPositive: true, type: 'amber' },
    ],
    growthChart: [
        { name: 'Aug', revenue: 4200, profit: 1200 },
        { name: 'Sep', revenue: 5800, profit: 1800 },
        { name: 'Oct', revenue: 5100, profit: 1500 },
        { name: 'Nov', revenue: 7200, profit: 2400 },
        { name: 'Dec', revenue: 6800, profit: 2100 },
        { name: 'Jan', revenue: 8500, profit: 3200 },
    ],
    distribution: [
        { name: 'OpEx', value: 45, color: '#3b82f6' },
        { name: 'Payroll', value: 30, color: '#8b5cf6' },
        { name: 'S&M', value: 15, color: '#14b8a6' },
        { name: 'Other', value: 10, color: '#f59e0b' },
    ],
    insights: [
        { title: 'Tax Strategy Optimization', effect: '+12pts', status: 'Available Now', color: 'purple' },
        { title: 'OpEx Conversion Growth', effect: '8.4%', status: 'In Progress', color: 'blue' },
        { title: 'Cash Flow Seasonal Shield', effect: 'Protected', status: 'Active', color: 'green' }
    ]
};

export const mockForecastingData = {
    baseData: [
        { month: 'Jan', revenue: 8500, cash: 45000, isForecast: false },
        { month: 'Feb', revenue: 9200, cash: 48000, isForecast: false },
        { month: 'Mar', revenue: 8800, cash: 46000, isForecast: false },
        { month: 'Apr', revenue: 10400, cash: 52000, isForecast: true },
        { month: 'May', revenue: 11200, cash: 58000, isForecast: true },
        { month: 'Jun', revenue: 12500, cash: 65000, isForecast: true },
    ],
    scenarios: {
        'Conservative': { multiplier: 0.85, growth: '+4.2%', risk: 'Low', color: '#3b82f6', colorClass: 'brand-blue' },
        'Realistic': { multiplier: 1.0, growth: '+12.8%', risk: 'Medium', color: '#8b5cf6', colorClass: 'brand-purple' },
        'Aggressive': { multiplier: 1.3, growth: '+28.4%', risk: 'High', color: '#14b8a6', colorClass: 'brand-teal' }
    }
};

export const mockFinancialHealth = {
    score: 84,
    riskLevel: 'Low',
    metrics: [
        { label: 'Net Profit Margin', score: 82, weight: 30, desc: 'Your 18.4% margin is 5.2% above industry median.', color: 'brand-green' },
        { label: 'Current Ratio', score: 94, weight: 25, desc: 'Highest asset liquidity coverage in your peer group.', color: 'brand-blue' },
        { label: 'Debt-to-Equity', score: 45, weight: 20, desc: 'Leverage is slightly higher than regional safety norms.', color: 'brand-amber' },
        { label: 'Cash Runway', score: 68, weight: 15, desc: 'Current burn rate allows for 14.2 months of operation.', color: 'brand-purple' },
        { label: 'Revenue Growth', score: 88, weight: 10, desc: 'YoY growth remains in the top 10th percentile.', color: 'brand-teal' },
    ]
};
