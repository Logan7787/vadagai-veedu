import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Bell, Trash2, Home, IndianRupee, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '../../components/ui/Badge';
import { notificationService, type Notification } from '../../services/notificationService';

const Notifications = () => {
    const { profile } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (profile?.id) {
            fetchNotifications();
        }
    }, [profile]);

    const fetchNotifications = async () => {
        if (!profile?.id) return;
        setLoading(true);
        try {
            const data = await notificationService.getNotifications(profile.id);
            setNotifications(data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id: string) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const deleteNotification = async (id: string) => {
        try {
            await notificationService.deleteNotification(id);
            setNotifications(notifications.filter(n => n.id !== id));
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    return (
        <div className="bg-slate-50 font-sans p-6 md:p-12 min-h-full">
            <div className="mb-10">
                <h1 className="text-4xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
                    Notifications <Bell className="w-8 h-8 text-primary fill-current" />
                </h1>
                <p className="text-slate-500 font-medium mt-2">Alerts for your favorite homes</p>
            </div>

            <main className="max-w-4xl">
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-white rounded-3xl animate-pulse border border-slate-100" />
                        ))}
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[40px] shadow-sm border border-slate-100">
                        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                            <Bell className="w-12 h-12 text-slate-200" />
                        </div>
                        <h2 className="text-xl font-black text-slate-800 mb-2">No alerts yet</h2>
                        <p className="text-slate-400 max-w-xs font-bold uppercase tracking-widest text-[10px] leading-loose">We'll notify you when rent drops or new houses are listed near you.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {notifications.map((n) => (
                            <div
                                key={n.id}
                                onClick={() => !n.is_read && markAsRead(n.id)}
                                className={`group bg-white p-6 rounded-[32px] border transition-all cursor-pointer shadow-sm hover:shadow-md ${n.is_read ? 'border-slate-100 opacity-80' : 'border-primary/20 bg-primary/[0.02]'}`}
                            >
                                <div className="flex gap-5">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${n.type === 'rent_drop' ? 'bg-red-50 text-red-500' : 'bg-primary/10 text-primary'}`}>
                                        {n.type === 'rent_drop' ? <IndianRupee className="w-6 h-6" /> : <Home className="w-6 h-6" />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h3 className={`font-black uppercase tracking-tight ${n.is_read ? 'text-slate-600' : 'text-slate-900 text-lg'}`}>{n.title}</h3>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-slate-100 bg-slate-50">
                                                        {n.type?.replace('_', ' ')}
                                                    </Badge>
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                                        <Clock className="w-3 h-3" /> {format(new Date(n.created_at), 'MMM dd, HH:mm')}
                                                    </span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteNotification(n.id);
                                                }}
                                                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <p className="text-slate-500 text-sm font-medium leading-relaxed">{n.content}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Notifications;
