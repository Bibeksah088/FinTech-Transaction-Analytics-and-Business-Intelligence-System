import React from 'react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 p-4 rounded-lg shadow-xl">
                <p className="text-slate-300 font-medium mb-2">{label}</p>
                {payload.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                        <span className="text-slate-400">{entry.name}:</span>
                        <span className="text-white font-semibold">
                            {typeof entry.value === 'number' && entry.name.toLowerCase().includes('amount') 
                                ? `₹${entry.value.toLocaleString('en-IN')}` 
                                : entry.value.toLocaleString('en-IN')}
                        </span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const TransactionCharts = ({ type, data }) => {
    const COLORS = ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e'];

    if (!data || data.length === 0) return null;

    const renderChart = () => {
        switch (type) {
            case 'area':
                return (
                    <div className="h-96 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke="#475569" tick={{fill: '#94a3b8'}} tickFormatter={(str) => str.split('-').slice(1).join('/')} />
                                <YAxis stroke="#475569" tick={{fill: '#94a3b8'}} tickFormatter={(val) => `₹${(val/1000).toFixed(0)}k`} />
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <RechartsTooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="total_amount" name="Total Amount" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" />
                                <Line type="monotone" dataKey="moving_avg_7d" name="7D Avg" stroke="#f59e0b" strokeWidth={2} dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                );
            case 'bar':
                return (
                    <div className="h-80 w-full glass-card p-6 rounded-2xl animate-fade-in">
                        <h3 className="text-lg font-semibold text-white mb-6">Payment Methods Volume</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="method" stroke="#475569" tick={{fill: '#94a3b8'}} />
                                <YAxis stroke="#475569" tick={{fill: '#94a3b8'}} tickFormatter={(val) => `₹${(val/1000000).toFixed(1)}M`} />
                                <RechartsTooltip content={<CustomTooltip />} />
                                <Bar dataKey="total_amount" name="Volume" radius={[4, 4, 0, 0]}>
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                );
            case 'donut':
                return (
                    <div className="h-96 w-full glass-card p-6 rounded-2xl flex flex-col animate-fade-in">
                        <h3 className="text-lg font-semibold text-white mb-2">Transaction Distribution</h3>
                        <div className="flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data}
                                        innerRadius={80}
                                        outerRadius={110}
                                        paddingAngle={5}
                                        dataKey="count"
                                        nameKey="method"
                                        stroke="none"
                                    >
                                        {data.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ color: '#cbd5e1' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                );
            case 'line':
                return (
                    <div className="h-80 w-full glass-card p-6 rounded-2xl animate-fade-in">
                        <h3 className="text-lg font-semibold text-white mb-6">Hourly Activity</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="hour" stroke="#475569" tick={{fill: '#94a3b8'}} tickFormatter={(h) => `${h}:00`} />
                                <YAxis stroke="#475569" tick={{fill: '#94a3b8'}} />
                                <RechartsTooltip content={<CustomTooltip />} />
                                <Line type="monotone" dataKey="count" name="Transactions" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                );
            default:
                return null;
        }
    };

    if (type === 'area') {
        return (
            <div className="glass-card p-6 rounded-2xl animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-white">Transaction Volume Over Time</h3>
                    <div className="flex gap-2">
                        <span className="flex items-center gap-1 text-sm text-slate-400">
                            <div className="w-3 h-3 rounded-full bg-cyan-500"></div> Volume
                        </span>
                        <span className="flex items-center gap-1 text-sm text-slate-400">
                            <div className="w-3 h-1 bg-amber-500"></div> 7D Avg
                        </span>
                    </div>
                </div>
                {renderChart()}
            </div>
        );
    }

    return renderChart();
};

export default TransactionCharts;
