import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { MessageCircle, User, ArrowLeft, Send } from 'lucide-react';

import { format } from 'date-fns';

const TenantInbox = () => {
    const { profile } = useAuth();
    const [conversations, setConversations] = useState<any[]>([]);
    const [selectedConv, setSelectedConv] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (profile?.id) {
            fetchConversations();
        }
    }, [profile]);

    const fetchConversations = async () => {
        const { data, error } = await supabase
            .from('messages')
            .select('*, profiles:sender_id(full_name, phone), receiver_profiles:receiver_id(full_name, phone)')
            .or(`sender_id.eq.${profile?.id},receiver_id.eq.${profile?.id}`)
            .order('created_at', { ascending: false });

        if (data && !error) {
            const grouped = data.reduce((acc: any, msg: any) => {
                const otherUser = msg.sender_id === profile?.id ? msg.receiver_profiles : msg.profiles;
                const otherUserId = msg.sender_id === profile?.id ? msg.receiver_id : msg.sender_id;

                if (!acc[otherUserId]) {
                    acc[otherUserId] = {
                        other_user_id: otherUserId,
                        other_user_name: otherUser?.full_name || 'Anonymous',
                        last_message: msg.content,
                        created_at: msg.created_at
                    };
                }
                return acc;
            }, {});
            setConversations(Object.values(grouped));
        }
        setLoading(false);
    };

    const fetchMessages = async (otherUserId: string) => {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .or(`and(sender_id.eq.${otherUserId},receiver_id.eq.${profile?.id}),and(sender_id.eq.${profile?.id},receiver_id.eq.${otherUserId})`)
            .order('created_at', { ascending: true });

        if (data && !error) {
            setMessages(data);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedConv) return;

        const { error } = await supabase.from('messages').insert({
            sender_id: profile?.id,
            receiver_id: selectedConv.other_user_id,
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
        <div className="bg-slate-50 font-sans flex flex-col h-[calc(100vh-6rem)] overflow-hidden p-6">
            <div className="mb-6 shrink-0">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Messages</h1>
                <p className="text-slate-500 font-medium text-sm">Chat with property owners</p>
            </div>

            <div className="flex flex-1 overflow-hidden bg-white rounded-[32px] shadow-sm border border-slate-200">
                {/* Conversations Sidebar */}
                <aside className={`w-full md:w-96 bg-white border-r border-slate-200 overflow-y-auto flex flex-col ${selectedConv ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                        <input
                            type="text"
                            placeholder="Search chats..."
                            className="w-full bg-white border-slate-200 rounded-2xl px-5 py-3 text-sm focus:ring-primary focus:border-primary shadow-sm"
                        />
                    </div>
                    {loading ? (
                        <div className="p-6 space-y-4">
                            {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-slate-50 rounded-3xl animate-pulse border border-slate-100" />)}
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                                <MessageCircle className="w-10 h-10 text-slate-200" />
                            </div>
                            <h4 className="font-black text-slate-800 mb-1">No messages</h4>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Connect with owners to start</p>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {conversations.map((conv) => (
                                <button
                                    key={conv.other_user_id}
                                    onClick={() => {
                                        setSelectedConv(conv);
                                        fetchMessages(conv.other_user_id);
                                    }}
                                    className={`w-full p-5 rounded-[28px] text-left transition-all flex items-center gap-4 group ${selectedConv?.other_user_id === conv.other_user_id ? 'bg-primary text-white shadow-2xl shadow-primary/20 scale-[1.02]' : 'hover:bg-slate-50 border border-transparent hover:border-slate-100 text-slate-700'}`}
                                >
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${selectedConv?.other_user_id === conv.other_user_id ? 'bg-white/20' : 'bg-slate-100 text-slate-400 group-hover:bg-white transition-colors'}`}>
                                        <User className="w-7 h-7" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-black truncate text-sm uppercase tracking-tight">{conv.other_user_name}</h3>
                                            <span className={`text-[10px] font-black uppercase tracking-widest opacity-60`}>
                                                {format(new Date(conv.created_at), 'HH:mm')}
                                            </span>
                                        </div>
                                        <p className={`text-xs truncate font-medium ${selectedConv?.other_user_id === conv.other_user_id ? 'text-white/80' : 'text-slate-500'}`}>
                                            {conv.last_message}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </aside>

                {/* Chat Area */}
                <main className={`flex-1 bg-slate-50 flex flex-col overflow-hidden ${!selectedConv ? 'hidden md:flex' : 'flex'}`}>
                    {selectedConv ? (
                        <>
                            <div className="bg-white/80 backdrop-blur-xl p-6 border-b border-slate-200 flex items-center justify-between shadow-sm relative z-10">
                                <div className="flex items-center gap-4">
                                    <button onClick={() => setSelectedConv(null)} className="md:hidden p-3 hover:bg-slate-50 rounded-2xl border border-slate-100">
                                        <ArrowLeft className="w-5 h-5 text-slate-500" />
                                    </button>
                                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/10">
                                        <User className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="font-black text-slate-900 uppercase tracking-tight">{selectedConv.other_user_name}</h2>
                                        <div className="text-[10px] text-emerald-500 font-black uppercase tracking-widest flex items-center gap-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                                {messages.map((msg, idx) => (
                                    <div
                                        key={idx}
                                        className={`flex-col flex ${msg.sender_id === profile?.id ? 'items-end' : 'items-start'}`}
                                    >
                                        <div className={`max-w-[75%] p-5 rounded-[32px] font-medium text-sm shadow-sm ${msg.sender_id === profile?.id ? 'bg-primary text-white rounded-tr-none shadow-primary/10' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'}`}>
                                            {msg.content}
                                        </div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 px-2">
                                            {format(new Date(msg.created_at), 'HH:mm')}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="p-6 bg-white border-t border-slate-200 shrink-0">
                                <div className="flex gap-4 max-w-5xl mx-auto">
                                    <div className="flex-1 relative flex items-center">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                            placeholder="Type a message to owner..."
                                            className="w-full bg-slate-50 border-slate-200 focus:ring-primary focus:border-primary rounded-[24px] px-8 h-16 text-sm font-medium shadow-inner"
                                        />
                                    </div>
                                    <Button onClick={handleSendMessage} className="rounded-2xl w-16 h-16 p-0 flex items-center justify-center shadow-xl shadow-primary/20 hover:scale-105 transition-all">
                                        <Send className="w-6 h-6" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-20 text-center bg-white/50">
                            <div className="w-32 h-32 bg-white rounded-[40px] shadow-2xl shadow-slate-200 flex items-center justify-center mb-10 rotate-3">
                                <MessageCircle className="w-16 h-16 text-primary opacity-20" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Select a conversation</h3>
                            <p className="max-w-xs font-bold text-slate-400 uppercase tracking-widest text-xs leading-loose">
                                Choose a property owner from the list on the left to start chatting about your next home.
                            </p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default TenantInbox;
