import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../hooks/useAuth';
import { Card } from '../../../components/ui/Card';
import { Home, Users, TrendingUp, Eye, Star } from 'lucide-react';

const OwnerOverview = () => {
    const { profile } = useAuth();
    const [stats, setStats] = useState({
        activeListings: 0,
        totalViews: 0,
        totalLeads: 0,
        pendingApprovals: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (profile?.id) {
            fetchStats();
        }
    }, [profile]);

    const fetchStats = async () => {
        try {
            const { data: props } = await supabase
                .from('properties')
                .select('id, views_count, status, favorites(count)')
                .eq('owner_id', profile?.id);

            const { count: leadsCount } = await supabase
                .from('messages')
                .select('*', { count: 'exact', head: true })
                .eq('receiver_id', profile?.id);

            if (props) {
                setStats({
                    activeListings: props.filter(p => p.status === 'approved').length,
                    totalViews: props.reduce((acc, p) => acc + (p.views_count || 0), 0),
                    totalLeads: leadsCount || 0,
                    pendingApprovals: props.filter(p => p.status === 'pending').length
                });
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: 'Active Listings', value: stats.activeListings, icon: Home, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Total Views', value: stats.totalViews, icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Tenant Leads', value: stats.totalLeads, icon: Users, color: 'text-primary', bg: 'bg-primary/5' },
        { label: 'Pending Approval', value: stats.pendingApprovals, icon: Star, color: 'text-amber-600', bg: 'bg-amber-50' },
    ];

    if (loading) return <div className="animate-pulse space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white rounded-3xl" />)}
        </div>
        <div className="h-64 bg-white rounded-3xl" />
    </div>;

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
                <Card className="lg:col-span-2 p-10 border-none shadow-xl shadow-slate-200/50">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">Performance Summary</h3>
                            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Tenant Interest Over Time</p>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-2xl font-black text-sm">
                            <TrendingUp className="w-4 h-4" /> +12%
                        </div>
                    </div>
                    {/* Placeholder for performance visualization */}
                    <div className="h-64 flex items-end justify-between gap-4">
                        {[30, 45, 35, 60, 40, 75, 50, 65, 45, 55, 70, 60].map((h, i) => (
                            <div key={i} className="group relative flex-1 flex flex-col items-center">
                                <div
                                    className="w-full bg-primary/10 rounded-t-xl group-hover:bg-primary transition-all cursor-pointer relative"
                                    style={{ height: `${h}%` }}
                                />
                                <span className="text-[8px] font-bold text-slate-300 mt-4 uppercase">Day {i + 1}</span>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="p-10 border-none shadow-xl shadow-slate-200/50 bg-slate-900 text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="text-xl font-black tracking-tight mb-4">Quick Tip</h3>
                        <p className="text-slate-400 font-medium leading-relaxed mb-8">
                            "Including more than 3 high-quality photos increases tenant inquiries by up to 60%. Consider updating your listings with fresh visuals."
                        </p>
                        <button className="px-6 py-3 bg-white text-slate-900 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-lg shadow-white/5">
                            Improve Listings
                        </button>
                    </div>
                    <Star className="absolute -bottom-10 -right-10 w-40 h-40 text-white/5" />
                </Card>
            </div>
        </div>
    );
};

export default OwnerOverview;
