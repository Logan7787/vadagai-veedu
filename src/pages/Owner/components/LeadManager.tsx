import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../hooks/useAuth';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Phone, Calendar, ArrowRight, MessageSquare } from 'lucide-react';

const LeadManager = () => {
    const { profile } = useAuth();
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (profile?.id) {
            fetchLeads();
        }
    }, [profile]);

    const fetchLeads = async () => {
        try {
            // Fetch messages (direct leads)
            const { data: messages } = await supabase
                .from('messages')
                .select('sender_id, content, created_at, profiles:sender_id(full_name, phone)')
                .eq('receiver_id', profile?.id)
                .order('created_at', { ascending: false });

            // Fetch property favorites (indirect leads)
            const { data: props } = await supabase
                .from('properties')
                .select('id, title, favorites(user_id, profiles:user_id(full_name, phone))')
                .eq('owner_id', profile?.id);

            const indirectLeads: any[] = [];
            props?.forEach(p => {
                p.favorites?.forEach((f: any) => {
                    indirectLeads.push({
                        type: 'favorite',
                        property_title: p.title,
                        user_name: (f.profiles as any)?.full_name || (f.profiles as any)?.[0]?.full_name || 'Anonymous',
                        phone: (f.profiles as any)?.phone || (f.profiles as any)?.[0]?.phone || 'N/A',
                        created_at: new Date().toISOString() // Fallback as favorites might not have timestamp in schema
                    });
                });
            });

            const directLeads = messages?.map(m => ({
                type: 'message',
                property_title: 'Direct Inquiry',
                user_name: (m.profiles as any)?.full_name || (m.profiles as any)?.[0]?.full_name || 'Anonymous',
                phone: (m.profiles as any)?.phone || (m.profiles as any)?.[0]?.phone || 'N/A',
                content: m.content,
                created_at: m.created_at
            })) || [];

            setLeads([...directLeads, ...indirectLeads].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="space-y-4 animate-pulse">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-white rounded-3xl" />)}
    </div>;

    return (
        <div className="space-y-8">
            <header>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Interested Tenants</h3>
                <p className="text-sm text-slate-500 font-medium">Potential leads who interacted with your properties.</p>
            </header>

            {leads.length === 0 ? (
                <Card className="p-20 text-center border-dashed border-2 bg-transparent text-slate-400 font-bold uppercase tracking-widest text-sm">
                    No leads discovered yet
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {leads.map((lead, i) => (
                        <Card key={i} className="p-6 border-none shadow-xl shadow-slate-200/40 hover:scale-[1.01] transition-transform">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className={`p-4 rounded-2xl ${lead.type === 'message' ? 'bg-primary/10 text-primary' : 'bg-red-50 text-red-500'}`}>
                                        {lead.type === 'message' ? <MessageSquare className="w-6 h-6" /> : <Calendar className="w-6 h-6" />}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-black text-slate-900">{lead.user_name}</h4>
                                            <Badge variant={lead.type === 'message' ? 'primary' : 'secondary'} className="text-[8px] uppercase font-black tracking-widest px-2 py-0">
                                                {lead.type}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-slate-500 font-bold uppercase tracking-tighter">
                                            Interested in <span className="text-slate-800">{lead.property_title}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl text-slate-600 font-bold text-xs border border-slate-100">
                                        <Phone className="w-3 h-3" /> {lead.phone}
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                                        Connect Now <ArrowRight className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                            {lead.content && (
                                <div className="mt-4 pt-4 border-t border-slate-50 text-sm text-slate-600 font-medium italic">
                                    "{lead.content}"
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LeadManager;
