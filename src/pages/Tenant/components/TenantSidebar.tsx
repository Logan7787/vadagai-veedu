import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Home, Heart, GitCompare, MessageSquare,
    Bell, Settings, LogOut, Menu, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { toast } from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { notificationService } from '../../../services/notificationService';

const TenantSidebar = ({ isOpen, toggleSidebar }: { isOpen: boolean, toggleSidebar: () => void }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, signOut } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (user?.id) {
            notificationService.getUnreadCount(user.id).then(setUnreadCount);
            // Simple polling every minute
            const interval = setInterval(() => {
                notificationService.getUnreadCount(user.id).then(setUnreadCount);
            }, 60000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const isActive = (path: string) => location.pathname === path;

    const navItems = [
        { id: 'home', label: 'Discover', icon: Home, path: '/' },
        { id: 'favorites', label: 'Saved Homes', icon: Heart, path: '/favorites' },
        { id: 'compare', label: 'Compare', icon: GitCompare, path: '/compare' },
        { id: 'notifications', label: 'Alerts', icon: Bell, path: '/notifications' },
        { id: 'inbox', label: 'Messages', icon: MessageSquare, path: '/inbox' },
        { id: 'settings', label: 'My Account', icon: Settings, path: '/settings' },
    ];

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
        toast.success('Logged out successfully');
    };

    return (
        <aside
            className={`bg-white border-r border-slate-200 transition-all duration-300 hidden md:flex flex-col sticky top-0 h-screen z-50 ${isOpen ? 'w-72' : 'w-24'}`}
        >
            {/* Header */}
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className={`flex items-center gap-3 ${!isOpen && 'hidden'}`}>
                    <div className="p-2 bg-primary rounded-xl text-white shadow-lg shadow-primary/20">
                        <Home className="w-5 h-5" />
                    </div>
                    <span className="font-black text-xl text-slate-900 tracking-tight">V-Veedu</span>
                </div>
                <button onClick={toggleSidebar} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400">
                    <Menu className="w-5 h-5" />
                </button>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto mt-4">
                {navItems.map((item) => (
                    <Link
                        key={item.id}
                        to={item.path}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group ${isActive(item.path) ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        <div className="relative">
                            <item.icon className="w-6 h-6 shrink-0" />
                            {!isOpen && item.id === 'notifications' && unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
                            )}
                        </div>
                        {isOpen && (
                            <div className="flex-1 flex items-center justify-between">
                                <span className="font-bold">{item.label}</span>
                                {item.id === 'notifications' && unreadCount > 0 ? (
                                    <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                ) : (
                                    <ChevronRight className={`w-4 h-4 opacity-0 transition-opacity ${!isActive(item.path) && 'group-hover:opacity-100'}`} />
                                )}
                            </div>
                        )}
                    </Link>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all"
                >
                    <LogOut className="w-6 h-6 shrink-0" />
                    {isOpen && <span className="font-bold text-sm uppercase tracking-widest">Logout</span>}
                </button>
            </div>
        </aside>
    );
};

export default TenantSidebar;
