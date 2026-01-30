import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Check, X, Home, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';

const PropertyQueue = () => {
    const [pendingProperties, setPendingProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQueue();
    }, []);

    const fetchQueue = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('properties')
                .select('*, profiles(full_name)')
                .eq('status', 'pending')
                .order('created_at', { ascending: true });

            if (error) throw error;
            setPendingProperties(data || []);
        } catch (e) {
            toast.error('Failed to load queue');
        } finally {
            setLoading(false);
        }
    };

    const handleApproval = async (id: string, approve: boolean) => {
        try {
            const { error } = await supabase
                .from('properties')
                .update({ status: approve ? 'approved' : 'inactive' })
                .eq('id', id);

            if (error) throw error;
            toast.success(approve ? 'Property Approved!' : 'Property Rejected');
            fetchQueue();
        } catch (e) {
            toast.error('Operation failed');
        }
    };

    return (
        <section className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                    Approval Queue <Badge variant="warning">{pendingProperties.length}</Badge>
                </h3>
                <Button variant="ghost" size="sm" onClick={fetchQueue}>Refresh List</Button>
            </div>

            <div className="bg-white rounded-[32px] overflow-hidden shadow-xl border border-slate-100">
                {loading ? (
                    <div className="p-20 text-center animate-pulse text-slate-400 font-bold uppercase tracking-widest text-sm">Fetching queue...</div>
                ) : pendingProperties.length === 0 ? (
                    <div className="p-20 text-center flex flex-col items-center">
                        <div className="w-20 h-20 bg-emerald-50 text-emerald-400 rounded-full flex items-center justify-center mb-6">
                            <Check className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2">All Clear!</h3>
                        <p className="text-slate-500 font-medium max-w-xs mx-auto">There are no properties waiting for approval at this moment.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Property Details</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Owner</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {pendingProperties.map((prop) => (
                                    <tr key={prop.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-200">
                                                    <Home className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <p className="font-extrabold text-slate-800 leading-none mb-2">{prop.title}</p>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-primary bg-primary/5 px-2 py-1 rounded-lg">₹{prop.rent_amount?.toLocaleString()}</span>
                                                        <span className="text-[10px] text-slate-400 font-bold uppercase">{prop.city}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-700 text-sm">{prop.profiles?.full_name || 'Anonymous'}</span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase">{new Date(prop.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleApproval(prop.id, false)}
                                                    className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                    title="Reject"
                                                >
                                                    <X className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleApproval(prop.id, true)}
                                                    className="p-3 bg-emerald-50 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                                                    title="Approve"
                                                >
                                                    <Check className="w-5 h-5" />
                                                </button>
                                                <button className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-200 transition-all shadow-sm">
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
};

export default PropertyQueue;
