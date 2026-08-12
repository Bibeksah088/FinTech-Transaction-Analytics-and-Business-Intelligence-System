import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import TransactionCharts from './components/TransactionCharts';
import CustomerSegments from './components/CustomerSegments';
import InsightsPanel from './components/InsightsPanel';
import TransactionTable from './components/TransactionTable';
import { RefreshCw, AlertCircle } from 'lucide-react';

const API_BASE = '/api';

function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoints = [
        'kpis',
        'transactions/daily',
        'transactions/by-method',
        'transactions/hourly',
        'customers/segments',
        'insights',
        'transactions/recent'
      ];

      const results = await Promise.all(
        endpoints.map(async (endpoint) => {
          const res = await fetch(`${API_BASE}/${endpoint}`);
          if (!res.ok) throw new Error(`Failed to fetch ${endpoint}: ${res.status}`);
          return res.json();
        })
      );

      const [kpis, dailyTransactions, methodTransactions, hourlyTransactions, customerSegments, insights, recentTransactions] = results;

      setData({
        kpis,
        dailyTransactions,
        methodTransactions,
        hourlyTransactions,
        customerSegments: {
          segments: customerSegments.distribution || [],
          distribution: customerSegments.distribution || []
        },
        insights,
        recentTransactions
      });
    } catch (err) {
      console.error("API fetch failed:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const sectionTitles = {
    overview: 'Overview',
    transactions: 'Transactions',
    customers: 'Customer Segmentation',
    insights: 'AI Business Insights'
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex-1 flex items-center justify-center h-full">
            <div className="flex flex-col items-center">
                <div className="h-12 w-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-400">Loading analytics data...</p>
                <p className="text-slate-500 text-sm mt-2">This may take a moment on first startup</p>
            </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex-1 flex items-center justify-center h-full">
            <div className="bg-rose-500/10 border border-rose-500/50 text-rose-400 p-8 rounded-xl flex flex-col items-center max-w-lg text-center glass-card">
                <AlertCircle size={48} className="mb-4" />
                <h2 className="text-xl font-semibold mb-2">Failed to load data</h2>
                <p className="mb-2 text-slate-400">{error}</p>
                <p className="mb-6 text-sm text-slate-500">Make sure the backend is running at port 8000</p>
                <button onClick={fetchData} className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-lg transition-all font-medium shadow-lg shadow-cyan-500/20">
                    Retry
                </button>
            </div>
        </div>
      );
    }

    if (!data) return null;

    switch (activeSection) {
      case 'overview':
        return (
          <div className="space-y-6 animate-fade-in pb-10">
            <KPICards data={data.kpis} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <TransactionCharts type="area" data={data.dailyTransactions} />
                </div>
                <div>
                    <TransactionCharts type="donut" data={data.methodTransactions} />
                </div>
            </div>
          </div>
        );
      case 'transactions':
        return (
          <div className="space-y-6 animate-fade-in pb-10">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                 <TransactionCharts type="bar" data={data.methodTransactions} />
                 <TransactionCharts type="line" data={data.hourlyTransactions} />
             </div>
             <TransactionTable transactions={data.recentTransactions} />
          </div>
        );
      case 'customers':
        return (
          <div className="space-y-6 animate-fade-in pb-10">
            <CustomerSegments data={data.customerSegments} />
          </div>
        );
      case 'insights':
        return (
          <div className="space-y-6 animate-fade-in pb-10">
            <InsightsPanel insights={data.insights} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Background gradient blobs */}
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[40%] h-[40%] bg-violet-900/20 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Header */}
        <header className="h-20 border-b border-slate-800/60 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-8 z-10 shrink-0">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              {sectionTitles[activeSection] || 'Dashboard'}
            </h1>
            <p className="text-sm text-slate-400">Real-time transaction analytics & business intelligence</p>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
                onClick={fetchData} 
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:bg-slate-700/60 text-slate-300 hover:text-cyan-400 transition-all text-sm"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin text-cyan-400' : ''} />
              Refresh
            </button>
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-white font-semibold border-2 border-slate-800 shadow-lg shadow-violet-500/20">
                A
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8 z-10">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
