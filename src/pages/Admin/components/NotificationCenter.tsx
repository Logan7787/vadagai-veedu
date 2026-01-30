import { useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Bell, Send, Users, ShieldAlert, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';

const NotificationCenter = () => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [targetRole, setTargetRole] = useState('all');
    const [sending, setSending] = useState(false);

    const handleSendBulk = async () => {
        if (!title || !content) {
            toast.error('Please fill all fields');
            return;
        }

        setSending(true);
        try {
            // 1. Fetch target users
            let query = supabase.from('profiles').select('id');
            if (targetRole !== 'all') {
                query = query.eq('role', targetRole);
            }
            const { data: users, error: uError } = await query;
            if (uError) throw uError;

            if (!users || users.length === 0) {
                toast.error('No users found for selected role');
                return;
            }

            // 2. Insert notifications for each user
            const notifications = users.map(u => ({
                user_id: u.id,
                title,
                content,
                type: 'admin_broadcast',
                is_read: false
            }));

            const { error: nError } = await supabase.from('notifications').insert(notifications);
            if (nError) throw nError;

            toast.success(`Broadcasting to ${users.length} users...`);
            setTitle('');
            setContent('');
        } catch (e) {
            toast.error('Broadcast failed');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10">
            <Card className="p-10 border-none shadow-2xl shadow-primary/10 bg-gradient-to-br from-white to-slate-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                    <Bell className="w-48 h-48 rotate-12 text-primary" />
                </div>

                <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2 flex items-center gap-3">
                    Broadcaster <Zap className="w-6 h-6 text-primary fill-primary" />
                </h3>
                <p className="text-sm text-slate-500 font-medium mb-10">Send custom alerts and offers to all users on the platform.</p>

                <div className="space-y-8 relative z-10">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Target Group</label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                { id: 'all', label: 'Everyone', icon: Users },
                                { id: 'tenant', label: 'Tenants Only', icon: Zap },
                                { id: 'owner', label: 'Owners Only', icon: ShieldAlert },
                            ].map((role) => (
                                <button
                                    key={role.id}
                                    onClick={() => setTargetRole(role.id)}
                                    className={`flex items-center gap-4 p-5 rounded-3xl border-2 transition-all font-bold ${targetRole === role.id ? 'bg-primary/5 border-primary text-primary' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'}`}
                                >
                                    <role.icon className="w-6 h-6" />
                                    <span>{role.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Message Content</label>
                        <input
                            type="text"
                            placeholder="Notification Title (e.g. Weekend Offer! 🎉)"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-6 py-5 rounded-[24px] border-slate-100 bg-white ring-offset-0 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-black text-slate-800 placeholder:text-slate-300"
                        />
                        <textarea
                            placeholder="Message Body..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            rows={4}
                            className="w-full px-6 py-5 rounded-[24px] border-slate-100 bg-white ring-offset-0 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-slate-700 placeholder:text-slate-300"
                        />
                    </div>

                    <Button
                        onClick={handleSendBulk}
                        disabled={sending}
                        className="w-full h-16 rounded-[24px] text-lg font-black flex items-center justify-center gap-3 shadow-xl shadow-primary/20"
                    >
                        {sending ? 'Broadcasting...' : <>Send Broadcast <Send className="w-5 h-5" /></>}
                    </Button>
                </div>
            </Card>

            <Card className="p-8 border-none bg-amber-50 rounded-[32px] flex items-start gap-5">
                <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl">
                    <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                    <h4 className="font-black text-amber-900 mb-1 leading-none">Important Disclaimer</h4>
                    <p className="text-sm text-amber-700 font-medium leading-relaxed">
                        Broadcasting messages sends an immediate notification to all users in the selected category.
                        Please ensure the content is verified to maintain user trust and avoid spam reports.
                    </p>
                </div>
            </Card>
        </div>
    );
};

export default NotificationCenter;
