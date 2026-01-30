import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Card } from '../../../components/ui/Card';
import { Users, Home, AlertCircle, IndianRupee, TrendingUp, MapPin } from 'lucide-react';

const AdminOverview = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeListings: 0,
        pendingApprovals: 0,
        totalRevenue: 0,
        growth: 12
    });
    const [recentDemand, setRecentDemand] = useState<any[]>([]);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        const { count: uCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        const { count: aCount } = await supabase.from('properties').select('*', { count: 'exact', head: true }).eq('status', 'approved');
        const { count: pCount } = await supabase.from('properties').select('*', { count: 'exact', head: true }).eq('status', 'pending');

        // Mock revenue for now as payment system integration is separate
        setStats({
            totalUsers: uCount || 0,
            activeListings: aCount || 0,
            pendingApprovals: pCount || 0,
            totalRevenue: 125400,
            growth: 15
        });

        // City-wise Demand Mock
        setRecentDemand([
            { city: 'Madurai', count: 45, percentage: 80 },
            { city: 'Chennai', count: 32, percentage: 65 },
            { city: 'Coimbatore', count: 18, percentage: 40 },
        ]);
    };

    const statCards = [
        { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Active Listings', value: stats.activeListings, icon: Home, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Pending Approvals', value: stats.pendingApprovals, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'EST. Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: IndianRupee, color: 'text-primary', bg: 'bg-primary/5' },
    ];

    return (
        <div className="space-y-10">
            {/* Stat Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <Card key={i} className="p-8 border-none shadow-xl shadow-slate-200/50 hover:scale-[1.02] transition-transform">
                        <div className="flex items-center gap-6">
                            <div className={`p-4 ${stat.bg} ${stat.color} rounded-[24px]`}>
                                <stat.icon className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                <p className="text-3xl font-black text-slate-900 leading-none">{stat.value}</p>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Revenue Overview Chart (Placeholder SVG) */}
                <Card className="lg:col-span-2 p-10 border-none shadow-xl shadow-slate-200/50 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">Revenue Analytics</h3>
                            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Last 30 Days Growth</p>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-2xl font-black text-sm">
                            <TrendingUp className="w-4 h-4" /> +{stats.growth}%
                        </div>
                    </div>

                    <div className="h-64 flex items-end justify-between gap-4">
                        {[40, 60, 45, 80, 55, 90, 70, 85, 60, 75, 95, 80].map((h, i) => (
                            <div key={i} className="group relative flex-1 flex flex-col items-center">
                                <div
                                    className="w-full bg-primary/10 rounded-t-xl group-hover:bg-primary transition-all cursor-pointer relative"
                                    style={{ height: `${h}%` }}
                                >
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                        ₹{(h * 100).toLocaleString()}
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-slate-300 mt-4 uppercase">Day {i + 1}</span>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* City Wise Demand */}
                <Card className="p-10 border-none shadow-xl shadow-slate-200/50">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight mb-10">Demand by City</h3>
                    <div className="space-y-8">
                        {recentDemand.map((city, i) => (
                            <div key={i} className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-slate-400" />
                                        <span className="font-extrabold text-slate-700">{city.city}</span>
                                    </div>
                                    <span className="text-sm font-black text-slate-900">{city.count} listings</span>
                                </div>
                                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary rounded-full"
                                        style={{ width: `${city.percentage}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-10 py-4 bg-slate-50 text-slate-500 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-colors">
                        View Expansion Report
                    </button>
                </Card>
            </div>
        </div>
    );
};

export default AdminOverview;
