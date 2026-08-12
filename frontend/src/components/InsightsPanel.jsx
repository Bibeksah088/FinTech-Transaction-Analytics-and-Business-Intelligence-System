import React from 'react';
import { Lightbulb, TrendingUp, TrendingDown, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

const InsightsPanel = ({ insights }) => {
    if (!insights || insights.length === 0) return null;

    const getTypeConfig = (type) => {
        switch (type) {
            case 'success':
                return { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/50' };
            case 'warning':
                return { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/50' };
            case 'info':
            default:
                return { icon: Info, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/50' };
        }
    };

    return (
        <div className="space-y-6 max-w-4xl">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-violet-500 to-fuchsia-600 rounded-xl shadow-lg shadow-violet-500/20">
                    <Lightbulb className="text-white" size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white">AI Generated Insights</h2>
                    <p className="text-slate-400 text-sm">Automated analysis of your recent data</p>
                </div>
            </div>

            <div className="space-y-4">
                {insights.map((insight, idx) => {
                    const config = getTypeConfig(insight.type);
                    const Icon = config.icon;
                    const isPositive = insight.change_percentage > 0;
                    
                    return (
                        <div 
                            key={idx} 
                            className={`glass-card p-6 rounded-xl border-l-4 flex flex-col md:flex-row gap-6 items-start md:items-center animate-fade-in hover:bg-slate-800/80 transition-colors`}
                            style={{ borderLeftColor: insight.type === 'success' ? '#10b981' : insight.type === 'warning' ? '#f59e0b' : '#06b6d4', animationDelay: `${idx * 150}ms` }}
                        >
                            <div className={`p-3 rounded-full shrink-0 ${config.bg} ${config.color}`}>
                                <Icon size={24} />
                            </div>
                            
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-white mb-1">{insight.title}</h3>
                                <p className="text-slate-400">{insight.description}</p>
                            </div>

                            <div className="shrink-0 bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 min-w-[140px] flex flex-col items-center justify-center">
                                <span className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">{insight.metric}</span>
                                <div className={`flex items-center gap-1 font-bold text-lg ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                    {insight.change_percentage != null ? `${Math.abs(insight.change_percentage).toFixed(1)}%` : '—'}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default InsightsPanel;
