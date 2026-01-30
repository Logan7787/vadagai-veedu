import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../hooks/useAuth';
import { Button } from '../../../components/ui/Button';
import { User, MessageCircle, Send, Search, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

const OwnerInbox = () => {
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
                        created_at: msg.created_at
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
        <div className="h-[calc(100vh-180px)] bg-white rounded-[32px] overflow-hidden shadow-xl shadow-slate-200/50 flex border border-slate-100">
            {/* Conversations Sidebar */}
            <aside className={`w-full md:w-80 border-r border-slate-100 flex flex-col ${selectedConv ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-6 border-b border-slate-50">
                    <h3 className="font-black text-slate-800 tracking-tight mb-4 uppercase text-xs">Recent Inquiries</h3>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search tenants..."
                            className="w-full bg-slate-50 border-none rounded-xl pl-10 text-xs font-bold py-3"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {loading ? (
                        [1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-50 rounded-2xl animate-pulse" />)
                    ) : conversations.length === 0 ? (
                        <div className="text-center py-20 text-slate-300 font-black uppercase text-[10px] tracking-widest">No inquiries yet</div>
                    ) : (
                        conversations.map((conv) => (
                            <button
                                key={conv.sender_id}
                                onClick={() => {
                                    setSelectedConv(conv);
                                    fetchMessages(conv.sender_id);
                                }}
                                className={`w-full p-4 rounded-2xl text-left transition-all flex items-center gap-4 ${selectedConv?.sender_id === conv.sender_id ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'hover:bg-slate-50 text-slate-700'}`}
                            >
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${selectedConv?.sender_id === conv.sender_id ? 'bg-white/20' : 'bg-slate-100 text-slate-400'}`}>
                                    <User className="w-6 h-6" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <h4 className="font-black text-sm truncate">{conv.sender_name}</h4>
                                    <p className={`text-[10px] truncate font-bold uppercase ${selectedConv?.sender_id === conv.sender_id ? 'text-white/80' : 'text-slate-500'}`}>
                                        {conv.last_message}
                                    </p>
                                </div>
                                <div className="text-[10px] opacity-60 font-black">
                                    {format(new Date(conv.created_at), 'HH:mm')}
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </aside>

            {/* Chat Area */}
            <main className={`flex-1 flex flex-col bg-slate-50/30 ${!selectedConv ? 'hidden md:flex' : 'flex'}`}>
                {selectedConv ? (
                    <>
                        <header className="bg-white p-6 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button onClick={() => setSelectedConv(null)} className="md:hidden p-2 hover:bg-slate-50 rounded-full">
                                    <ArrowLeft className="w-5 h-5" />
                                </button>
                                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-900 leading-none mb-1">{selectedConv.sender_name}</h3>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Quality Tenant Lead</p>
                                </div>
                            </div>
                            <Button variant="outline" size="sm" className="rounded-xl font-black text-[10px] uppercase tracking-widest px-4 border-slate-200">
                                View Profile
                            </Button>
                        </header>

                        <div className="flex-1 overflow-y-auto p-10 space-y-6">
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.sender_id === profile?.id ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[70%] p-6 rounded-[32px] font-medium text-sm shadow-sm ${msg.sender_id === profile?.id ? 'bg-primary text-white rounded-tr-none shadow-primary/20' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100 shadow-slate-200/50'}`}>
                                        {msg.content}
                                        <div className={`text-[10px] mt-2 font-black uppercase opacity-60 ${msg.sender_id === profile?.id ? 'text-right' : 'text-left'}`}>
                                            {format(new Date(msg.created_at), 'HH:mm')}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-8 bg-white border-t border-slate-100">
                            <div className="flex gap-4 max-w-4xl mx-auto">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Type your response..."
                                    className="flex-1 bg-slate-50 border-none focus:ring-2 focus:ring-primary rounded-2xl px-6 font-bold text-sm"
                                />
                                <Button onClick={handleSendMessage} className="rounded-2xl w-14 h-14 p-0 flex items-center justify-center shadow-lg shadow-primary/20">
                                    <Send className="w-6 h-6" />
                                </Button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-20">
                        <div className="w-24 h-24 bg-slate-100 rounded-[32px] flex items-center justify-center mb-8 border border-slate-200/50">
                            <MessageCircle className="w-12 h-12 text-slate-300" />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Select an Inquiry</h3>
                        <p className="max-w-xs text-slate-500 font-medium leading-relaxed">Choose a potential tenant from the sidebar to discuss your listing and close the deal.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default OwnerInbox;
