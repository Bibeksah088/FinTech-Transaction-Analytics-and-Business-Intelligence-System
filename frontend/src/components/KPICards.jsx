import React, { useEffect, useState } from 'react';
import { IndianRupee, Activity, TrendingUp, Users, CreditCard, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const formatCurrency = (value) => {
    if (value >= 10000000) {
        return `₹${(value / 10000000).toFixed(2)}Cr`;
    } else if (value >= 100000) {
        return `₹${(value / 100000).toFixed(2)}L`;
    }
    return `₹${value.toLocaleString('en-IN')}`;
};

const formatNumber = (num) => {
    return num.toLocaleString('en-IN');
};

const AnimatedCounter = ({ value, isCurrency = false, isPercent = false, duration = 1000 }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime = null;
        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);
            
            // Ease out quad
            const easeOut = percentage * (2 - percentage);
            setCount(value * easeOut);

            if (percentage < 1) {
                requestAnimationFrame(animate);
            } else {
                setCount(value);
            }
        };
        requestAnimationFrame(animate);
    }, [value, duration]);

    if (isCurrency) return formatCurrency(count);
    if (isPercent) return `${count.toFixed(1)}%`;
    return formatNumber(Math.floor(count));
};

const KPICard = ({ title, value, icon: Icon, trend, isCurrency, isPercent, colorClass, gradientClass, delay }) => {
    return (
        <div 
            className={`glass-card rounded-2xl p-6 relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300 animate-slide-up`}
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${gradientClass}`}></div>
            
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-slate-800 ${colorClass}`}>
                    <Icon size={24} />
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-full ${trend >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {trend >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>
            
            <div>
                <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-white tracking-tight">
                    <AnimatedCounter value={value} isCurrency={isCurrency} isPercent={isPercent} />
                </h3>
            </div>
            
            {/* Hover glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
        </div>
    );
};

const KPICards = ({ data }) => {
    if (!data) return null;

    const cards = [
        {
            title: "Total Payment Volume",
            value: data.total_payment_volume,
            icon: IndianRupee,
            isCurrency: true,
            colorClass: "text-cyan-400",
            gradientClass: "from-cyan-500 to-blue-500"
        },
        {
            title: "Total Transactions",
            value: data.total_transactions,
            icon: Activity,
            colorClass: "text-violet-400",
            gradientClass: "from-violet-500 to-fuchsia-500"
        },
        {
            title: "Success Rate",
            value: data.success_rate,
            icon: TrendingUp,
            isPercent: true,
            trend: 1.2,
            colorClass: "text-emerald-400",
            gradientClass: "from-emerald-400 to-teal-500"
        },
        {
            title: "Active Customers",
            value: data.active_customers,
            icon: Users,
            trend: 5.4,
            colorClass: "text-amber-400",
            gradientClass: "from-amber-400 to-orange-500"
        },
        {
            title: "Avg Transaction Value",
            value: data.avg_transaction_value,
            icon: CreditCard,
            isCurrency: true,
            colorClass: "text-pink-400",
            gradientClass: "from-pink-500 to-rose-500"
        },
        {
            title: "MoM Growth",
            value: data.mom_growth,
            icon: TrendingUp,
            isPercent: true,
            trend: data.mom_growth,
            colorClass: "text-indigo-400",
            gradientClass: "from-indigo-500 to-purple-500"
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {cards.map((card, index) => (
                <KPICard key={index} {...card} delay={index * 100} />
            ))}
        </div>
    );
};

export default KPICards;
