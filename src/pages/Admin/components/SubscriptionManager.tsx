import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { CreditCard, Edit3, Star, Crown, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';

const SubscriptionManager = () => {
    const [subscriptions, setSubscriptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubs();
    }, []);

    const fetchSubs = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('subscriptions')
                .select('*')
                .order('price', { ascending: true });

            if (error) throw error;
            setSubscriptions(data || []);
        } catch (e) {
            toast.error('Failed to load subscriptions');
        } finally {
            setLoading(false);
        }
    };

    const tierIcons: any = {
        free: Zap,
        silver: Star,
        gold: Crown,
        pro: Zap,
        premium: Crown
    };

    return (
        <section className="space-y-10">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Revenue Tiers</h3>
                    <p className="text-sm text-slate-500 font-medium">Manage plan pricing and benefits.</p>
                </div>
                <Button className="rounded-2xl px-8 h-14">Add New Tier</Button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-[32px]" />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {subscriptions.map((sub) => {
                        const Icon = tierIcons[sub.id.split('_')[1]] || CreditCard;
                        const isOwner = sub.tier === 'owner';

                        return (
                            <Card key={sub.id} className="p-10 border-none shadow-xl shadow-slate-200/50 relative overflow-hidden group">
                                <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:scale-150 transition-transform duration-500 ${isOwner ? 'text-emerald-500' : 'text-blue-500'}`}>
                                    <Icon className="w-32 h-32" />
                                </div>

                                <Badge variant={isOwner ? "secondary" : "primary"} className="mb-6 uppercase tracking-widest px-4 py-2 rounded-xl text-[10px] font-black">
                                    {sub.tier} Plan
                                </Badge>

                                <h4 className="text-3xl font-black text-slate-900 capitalize mb-2">{sub.id.split('_')[1]}</h4>
                                <div className="flex items-baseline gap-1 mb-8">
                                    <span className="text-4xl font-black text-primary">₹{sub.price}</span>
                                    <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">/ Month</span>
                                </div>

                                <div className="space-y-4 mb-10">
                                    {(sub.benefits || []).map((b: string, i: number) => (
                                        <div key={i} className="flex items-center gap-3 text-sm font-bold text-slate-600">
                                            <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                                            {b}
                                        </div>
                                    ))}
                                </div>

                                <Button variant="outline" className="w-full rounded-2xl h-14 flex items-center justify-center gap-3 group-hover:bg-primary group-hover:text-white transition-all">
                                    <Edit3 className="w-4 h-4" /> Edit Tier
                                </Button>
                            </Card>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default SubscriptionManager;
