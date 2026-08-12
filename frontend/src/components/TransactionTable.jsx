import React from 'react';
import { Smartphone, CreditCard, Wallet, Clock, CheckCircle, XCircle } from 'lucide-react';

const TransactionTable = ({ transactions }) => {
    if (!transactions) return null;

    const getStatusStyle = (status) => {
        switch(status.toLowerCase()) {
            case 'success': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            case 'failed': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
            case 'pending': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
        }
    };

    const getStatusIcon = (status) => {
        switch(status.toLowerCase()) {
            case 'success': return <CheckCircle size={14} className="mr-1" />;
            case 'failed': return <XCircle size={14} className="mr-1" />;
            case 'pending': return <Clock size={14} className="mr-1" />;
            default: return null;
        }
    };

    const getMethodIcon = (method) => {
        switch(method.toLowerCase()) {
            case 'upi': return <Smartphone size={16} className="text-cyan-400" />;
            case 'credit card': 
            case 'debit card': return <CreditCard size={16} className="text-violet-400" />;
            case 'wallet': return <Wallet size={16} className="text-emerald-400" />;
            default: return <CreditCard size={16} className="text-slate-400" />;
        }
    };

    return (
        <div className="glass-card rounded-2xl overflow-hidden border border-slate-700/50">
            <div className="p-6 border-b border-slate-700/50 bg-slate-800/50 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Recent Transactions</h3>
                <button className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors">View All</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-900/40 text-slate-400 text-sm uppercase tracking-wider border-b border-slate-700/50">
                            <th className="p-4 font-medium">Transaction ID</th>
                            <th className="p-4 font-medium">Date & Time</th>
                            <th className="p-4 font-medium">Category</th>
                            <th className="p-4 font-medium">Method</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="text-slate-300 divide-y divide-slate-800/60">
                        {transactions.map((txn, idx) => (
                            <tr key={txn.id} className="hover:bg-slate-800/40 transition-colors animate-fade-in" style={{ animationDelay: `${idx * 50}ms` }}>
                                <td className="p-4 font-mono text-sm">{txn.transaction_id}</td>
                                <td className="p-4 text-sm text-slate-400">
                                    {new Date(txn.transaction_date).toLocaleString('en-IN', {
                                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                    })}
                                </td>
                                <td className="p-4 text-sm">{txn.category}</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 bg-slate-900 rounded-md">
                                            {getMethodIcon(txn.payment_method)}
                                        </div>
                                        <span className="text-sm">{txn.payment_method}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusStyle(txn.status)}`}>
                                        {getStatusIcon(txn.status)}
                                        {txn.status}
                                    </span>
                                </td>
                                <td className="p-4 text-right font-medium text-white">
                                    ₹{txn.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TransactionTable;
