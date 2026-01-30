import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { ArrowLeft, Send, User, MessageCircle, Phone, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const OwnerInbox = () => {
    const navigate = useNavigate();
    const { profile } = useAuth();
    const [conversations, setConversations] = useState<any[]>([]);
    const [selectedConv, setSelectedConv] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    useEffect(() => {
        if (profile?.id) {
            fetchConversations();
        }
    }, [profile]);

    const fetchConversations = async () => {
        const { data, error } = await supabase
            .from('messages')
            .select('*, profiles:sender_id(full_name, phone)')
            .eq('receiver_id', profile?.id)
            .order('created_at', { ascending: false });

        if (data && !error) {
            const grouped = data.reduce((acc: any, msg: any) => {
                if (!acc[msg.sender_id]) {
                    acc[msg.sender_id] = {
                        sender_id: msg.sender_id,
                        sender_name: msg.profiles?.full_name || 'Anonymous',
                        last_message: msg.content,
                        created_at: msg.created_at,
                        profiles: msg.profiles
                    };
                }
                return acc;
            }, {});
            setConversations(Object.values(grouped));
        }
        setLoading(false);
    };

    const fetchMessages = async (senderId: string) => {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .or(`and(sender_id.eq.${senderId},receiver_id.eq.${profile?.id}),and(sender_id.eq.${profile?.id},receiver_id.eq.${senderId})`)
            .order('created_at', { ascending: true });

        if (data && !error) {
            setMessages(data);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedConv) return;

        const { error } = await supabase.from('messages').insert({
            sender_id: profile?.id,
            receiver_id: selectedConv.sender_id,
            content: newMessage,
            is_read: false
        });

        if (!error) {
            setMessages([...messages, {
                sender_id: profile?.id,
                content: newMessage,
                created_at: new Date().toISOString()
            }]);
            setNewMessage('');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col h-screen">
            <header className="bg-white border-b border-slate-200 p-4 flex items-center gap-4 shrink-0">
                <button
                    onClick={() => navigate('/owner')}
                    className="p-2 hover:bg-slate-50 rounded-full transition-all"
                >
                    <ArrowLeft className="w-5 h-5 text-slate-500" />
                </button>
                <div>
                    <h1 className="text-xl font-black text-slate-900">Owner Inbox</h1>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Connect with potential tenants</p>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                <aside className="w-full md:w-96 bg-white border-r border-slate-200 overflow-y-auto hidden md:block">
                    {loading ? (
                        <div className="p-4 space-y-4">
                            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-50 rounded-2xl animate-pulse" />)}
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="p-10 text-center text-slate-400">
                            <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No messages yet</p>
                        </div>
                    ) : (
                        <div className="p-4 space-y-2">
                            {conversations.map((conv) => (
                                <button
                                    key={conv.sender_id}
                                    onClick={() => {
                                        setSelectedConv(conv);
                                        fetchMessages(conv.sender_id);
                                    }}
                                    className={`w-full p-4 rounded-2xl text-left transition-all flex items-center gap-4 ${selectedConv?.sender_id === conv.sender_id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-slate-50 text-slate-700'}`}
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${selectedConv?.sender_id === conv.sender_id ? 'bg-white/20' : 'bg-slate-100 text-slate-400'}`}>
                                        <User className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <h3 className="font-bold truncate">{conv.sender_name}</h3>
                                        <p className={`text-xs truncate ${selectedConv?.sender_id === conv.sender_id ? 'text-white/80' : 'text-slate-500'}`}>
                                            {conv.last_message}
                                        </p>
                                    </div>
                                    <div className="text-[10px] opacity-60">
                                        {format(new Date(conv.created_at), 'HH:mm')}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </aside>

                <main className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
                    {selectedConv ? (
                        <>
                            <div className="bg-white p-4 border-b border-slate-200 flex items-center justify-between shadow-sm relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <h2 className="font-black text-slate-800">{selectedConv.sender_name}</h2>
                                </div>
                                <Button
                                    onClick={() => setIsProfileModalOpen(true)}
                                    variant="ghost"
                                    size="sm"
                                    className="rounded-xl text-xs font-black uppercase tracking-widest text-primary hover:bg-primary/5"
                                >
                                    View Profile
                                </Button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                {messages.map((msg, idx) => (
                                    <div
                                        key={idx}
                                        className={`flex ${msg.sender_id === profile?.id ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[70%] p-4 rounded-3xl font-medium text-sm shadow-sm ${msg.sender_id === profile?.id ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'}`}>
                                            {msg.content}
                                            <p className={`text-[10px] mt-1 text-right opacity-60`}>
                                                {format(new Date(msg.created_at), 'HH:mm')}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 bg-white border-t border-slate-200 shrink-0">
                                <div className="flex gap-2 max-w-4xl mx-auto">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                        placeholder="Type your message..."
                                        className="flex-1 bg-slate-50 border-none focus:ring-2 focus:ring-primary rounded-2xl px-6"
                                    />
                                    <Button onClick={handleSendMessage} className="rounded-2xl w-14 h-14 p-0 flex items-center justify-center">
                                        <Send className="w-6 h-6" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-10 text-center">
                            <div className="w-24 h-24 bg-slate-200/50 rounded-full flex items-center justify-center mb-6">
                                <MessageCircle className="w-12 h-12 opacity-50" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-800 mb-2">Your Conversations</h3>
                            <p className="max-w-xs font-medium">Select a tenant from the left sidebar to start chatting about your property.</p>
                        </div>
                    )}
                </main>
            </div>

            {/* Profile Modal */}
            <AnimatePresence>
                {isProfileModalOpen && selectedConv && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsProfileModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden relative"
                        >
                            <div className="h-32 bg-primary relative">
                                <button
                                    onClick={() => setIsProfileModalOpen(false)}
                                    className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/40 text-white rounded-xl transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="px-8 pb-8">
                                <div className="relative -mt-16 mb-6">
                                    <div className="w-32 h-32 bg-white rounded-[32px] p-2 shadow-xl mx-auto">
                                        <div className="w-full h-full bg-slate-50 rounded-[24px] flex items-center justify-center text-primary">
                                            <User className="w-12 h-12" />
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center mb-10">
                                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedConv.sender_name}</h2>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Interested Tenant</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-3xl border border-slate-100">
                                        <div className="p-3 bg-white rounded-2xl shadow-sm text-primary">
                                            <Phone className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Contact Number</p>
                                            <p className="font-bold text-slate-700">{selectedConv.profiles?.phone || 'Not provided'}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <a
                                            href={`tel:${selectedConv.profiles?.phone}`}
                                            className="flex items-center justify-center gap-2 p-5 bg-primary text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
                                        >
                                            <Phone className="w-4 h-4" />
                                            Call
                                        </a>
                                        <button
                                            className="flex items-center justify-center gap-2 p-5 bg-slate-900 text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl shadow-slate-900/20 hover:scale-[1.02] transition-all"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                            History
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default OwnerInbox;
