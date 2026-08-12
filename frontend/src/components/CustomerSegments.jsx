import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell } from 'recharts';
import { Crown, Star, AlertTriangle, UserPlus } from 'lucide-react';

const CustomerSegments = ({ data }) => {
    if (!data) return null;

    const segmentColors = {
        'Champions': '#10b981',
        'Loyal Customers': '#06b6d4',
        'Loyal': '#06b6d4',
        'At Risk': '#f59e0b',
        'Needs Attention': '#f43f5e',
        'New': '#8b5cf6'
    };

    const segmentIcons = {
        'Champions': Crown,
        'Loyal Customers': Star,
        'Loyal': Star,
        'At Risk': AlertTriangle,
        'Needs Attention': AlertTriangle,
        'New': UserPlus
    };

    // Handle both API response formats
    const segments = data.segments || data.distribution || [];

    // Normalize segment data - backend returns segment_name, frontend expects name
    const normalizedSegments = segments.map(s => ({
        name: s.name || s.segment_name || 'Unknown',
        count: s.count || s.customer_count || 0,
        avg_monetary: s.avg_monetary || s.monetary || 0,
        avg_frequency: s.avg_frequency || s.frequency || 0,
        avg_recency: s.avg_recency || s.recency || 0
    }));

    // Transform data for radar chart
    const maxMonetary = Math.max(...normalizedSegments.map(s => s.avg_monetary), 1);
    const maxFrequency = Math.max(...normalizedSegments.map(s => s.avg_frequency), 1);
    const maxRecency = Math.max(...normalizedSegments.map(s => s.avg_recency), 1);

    const radarData = normalizedSegments.map(s => ({
        subject: s.name,
        Monetary: (s.avg_monetary / maxMonetary) * 100,
        Frequency: (s.avg_frequency / maxFrequency) * 100,
        Recency: ((maxRecency - s.avg_recency) / maxRecency) * 100,
        fullMark: 100
    }));

    // Bar chart data for distribution
    const barData = normalizedSegments.map(s => ({
        name: s.name,
        customers: s.count,
        color: segmentColors[s.name] || '#8b5cf6'
    }));

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <h2 className="text-xl font-semibold text-white px-2">Customer Segments (K-Means Clustering)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {normalizedSegments.map((segment, idx) => {
                        const Icon = segmentIcons[segment.name] || Star;
                        const color = segmentColors[segment.name] || '#8b5cf6';
                        return (
                            <div key={idx} className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
                                <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: color }}></div>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 rounded-lg bg-slate-800" style={{ color: color }}>
                                        <Icon size={20} />
                                    </div>
                                    <h3 className="font-semibold text-lg text-white">{segment.name}</h3>
                                </div>
                                
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-400 text-sm">Customers</span>
                                        <span className="text-white font-medium">{Math.round(segment.count).toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-400 text-sm">Avg Value</span>
                                        <span className="text-white font-medium">₹{Math.round(segment.avg_monetary).toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-400 text-sm">Avg Frequency</span>
                                        <span className="text-white font-medium">{Math.round(segment.avg_frequency)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-400 text-sm">Avg Recency</span>
                                        <span className="text-white font-medium">{Math.round(segment.avg_recency)} days</span>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Distribution Bar Chart */}
                <div className="glass-card p-6 rounded-2xl animate-fade-in">
                    <h3 className="text-lg font-semibold text-white mb-4">Segment Distribution</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="name" stroke="#475569" tick={{fill: '#94a3b8', fontSize: 12}} />
                                <YAxis stroke="#475569" tick={{fill: '#94a3b8'}} />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} itemStyle={{ color: '#e2e8f0' }} />
                                <Bar dataKey="customers" name="Customers" radius={[6, 6, 0, 0]}>
                                    {barData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col h-fit">
                <h3 className="text-lg font-semibold text-white mb-6">Segment Characteristics</h3>
                <div className="min-h-[300px]">
                    <ResponsiveContainer width="100%" height={300}>
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                            <PolarGrid stroke="#1e293b" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name="Monetary" dataKey="Monetary" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                            <Radar name="Frequency" dataKey="Frequency" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.2} />
                            <Radar name="Recency (Inverse)" dataKey="Recency" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} itemStyle={{ color: '#e2e8f0' }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-3 mt-4 text-sm text-slate-400">
                    <span className="flex items-center gap-1"><div className="w-3 h-3 bg-emerald-500 rounded-full opacity-60"></div> Monetary</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 bg-cyan-500 rounded-full opacity-60"></div> Frequency</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-500 rounded-full opacity-60"></div> Recency</span>
                </div>
            </div>
        </div>
    );
};

export default CustomerSegments;
