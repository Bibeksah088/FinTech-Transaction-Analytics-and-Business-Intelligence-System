import React from 'react';
import { LayoutDashboard, Receipt, Users, BrainCircuit, Sparkles, LogOut, Settings } from 'lucide-react';

const Sidebar = ({ activeSection, setActiveSection }) => {
    const navItems = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'transactions', label: 'Transactions', icon: Receipt },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'insights', label: 'AI Insights', icon: BrainCircuit },
    ];

    return (
        <aside className="w-64 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800/60 flex flex-col h-full shrink-0 z-20">
            {/* Logo area */}
            <div className="h-20 flex items-center px-6 border-b border-slate-800/60">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white">
                        PayScope<span className="text-cyan-400">.ai</span>
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Menu</div>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveSection(item.id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 text-cyan-400 shadow-sm' 
                                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                            }`}
                        >
                            <Icon size={20} className={`${isActive ? 'text-cyan-400' : 'group-hover:text-cyan-400 transition-colors'}`} />
                            <span className="font-medium">{item.label}</span>
                            {isActive && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
                            )}
                        </button>
                    )
                })}
            </nav>

            {/* Bottom section */}
            <div className="p-4 border-t border-slate-800/60 space-y-2">
                <div className="bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 rounded-xl p-4 flex items-center gap-3 mb-4">
                    <Sparkles className="text-violet-400" size={20} />
                    <div>
                        <p className="text-xs text-violet-300 font-medium">Powered by AI</p>
                        <p className="text-[10px] text-slate-400">Predictive analytics active</p>
                    </div>
                </div>
                
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors">
                    <Settings size={20} />
                    <span className="font-medium text-sm">Settings</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors">
                    <LogOut size={20} />
                    <span className="font-medium text-sm">Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
