import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../hooks/useAuth';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { IndianRupee, Trash2, Edit3, Pause, Play, Eye, Search, Plus, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface MyListingsProps {
    onTabChange?: (tab: string) => void;
}

const MyListings = ({ onTabChange }: MyListingsProps) => {
    const { profile } = useAuth();
    const [properties, setProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState<string | null>(null);

    useEffect(() => {
        if (profile?.id) {
            fetchMyProperties();
        }
    }, [profile]);

    const fetchMyProperties = async () => {
        try {
            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .eq('owner_id', profile?.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setProperties(data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (id: string, currentStatus: string) => {
        setActionId(id);
        const newStatus = currentStatus === 'approved' ? 'inactive' : 'approved';
        try {
            const { error } = await supabase
                .from('properties')
                .update({ status: newStatus })
                .eq('id', id);

            if (error) throw error;
            setProperties(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
            toast.success(`Property marked as ${newStatus}`);
        } catch (error) {
            toast.error('Failed to update status');
        } finally {
            setActionId(null);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this listing permanently?')) return;
        setActionId(id);
        try {
            const { error } = await supabase.from('properties').delete().eq('id', id);
            if (error) throw error;
            setProperties(prev => prev.filter(p => p.id !== id));
            toast.success('Property deleted');
        } catch (error) {
            toast.error('Failed to delete property');
        } finally {
            setActionId(null);
        }
    };

    if (loading) return <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-3xl" />)}
    </div>;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">Active Listings</h3>
                    <p className="text-sm text-slate-500 font-medium">Manage and optimize your property visibility.</p>
                </div>
                <Button onClick={() => onTabChange?.('add')} className="rounded-2xl px-8 flex items-center gap-2">
                    <Plus className="w-5 h-5" /> Add New
                </Button>
            </div>

            {properties.length === 0 ? (
                <Card className="p-20 text-center border-dashed border-2 bg-transparent">
                    <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                        <Search className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-black text-slate-800 mb-2 tracking-tight">No listings found</h3>
                    <p className="text-slate-500 font-medium mb-8 max-w-xs mx-auto">Ready to find your next quality tenant? List your property today.</p>
                    <Button onClick={() => onTabChange?.('add')} variant="outline" className="rounded-xl">Create My First Listing</Button>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {properties.map((prop) => (
                        <Card key={prop.id} className="p-6 border-none shadow-xl shadow-slate-200/40 hover:shadow-2xl transition-all relative overflow-hidden group">
                            <div className="flex flex-col md:flex-row gap-8 items-center">
                                {/* Thumbnail */}
                                <div className="w-full md:w-48 h-40 rounded-3xl overflow-hidden bg-slate-100 relative shrink-0">
                                    <img
                                        src={prop.photos?.[0] || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=800'}
                                        alt=""
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-all" />
                                    <Badge className="absolute top-4 left-4 font-black uppercase tracking-widest text-[10px] bg-white/90 backdrop-blur" variant="slate">
                                        {prop.type}
                                    </Badge>
                                </div>

                                {/* Content */}
                                <div className="flex-1 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-2">{prop.title}</h4>
                                            <div className="flex items-center gap-4 text-slate-500 text-sm font-bold">
                                                <span className="flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" /> {prop.rent_amount?.toLocaleString()}</span>
                                                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                                                <span className="flex items-center gap-1 uppercase tracking-widest text-[10px]">{prop.furnishing_status}</span>
                                            </div>
                                        </div>
                                        <Badge variant={prop.status === 'approved' ? 'success' : prop.status === 'pending' ? 'warning' : 'slate'} className="font-black uppercase tracking-widest text-[10px] px-3 py-1">
                                            {prop.status}
                                        </Badge>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {prop.move_in_tags?.slice(0, 3).map((tag: string) => (
                                            <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-tight italic">#{tag}</span>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-4">
                                        <div className="flex items-center gap-6">
                                            <div className="flex items-center gap-2">
                                                <Eye className="w-4 h-4 text-slate-400" />
                                                <span className="text-sm font-black text-slate-800">{prop.views_count || 0} <span className="text-[10px] text-slate-400 font-bold uppercase ml-1">Views</span></span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Users className="w-4 h-4 text-slate-400" />
                                                <span className="text-sm font-black text-slate-800">12 <span className="text-[10px] text-slate-400 font-bold uppercase ml-1">Interests</span></span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="rounded-xl h-10 w-10 p-0"
                                                onClick={() => onTabChange?.('edit-' + prop.id)}
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className={`rounded-xl h-10 px-4 flex items-center gap-2 font-black text-[10px] uppercase tracking-widest ${prop.status === 'approved' ? 'text-amber-600 border-amber-100 bg-amber-50' : 'text-emerald-600 border-emerald-100 bg-emerald-50'}`}
                                                onClick={() => handleToggleStatus(prop.id, prop.status)}
                                                disabled={actionId === prop.id}
                                            >
                                                {prop.status === 'approved' ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Resume</>}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="rounded-xl h-10 w-10 p-0 text-red-500 border-red-100 hover:bg-red-50"
                                                onClick={() => handleDelete(prop.id)}
                                                disabled={actionId === prop.id}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyListings;
