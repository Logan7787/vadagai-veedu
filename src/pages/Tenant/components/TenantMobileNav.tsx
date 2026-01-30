import { Link, useLocation } from 'react-router-dom';
import { Home, GitCompare, Heart, MessageSquare, Bell, Settings } from 'lucide-react';

const TenantMobileNav = () => {
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <footer className="md:hidden fixed bottom-4 left-4 right-4 z-50">
            <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl p-3 flex justify-around items-center">
                <Link to="/" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/') ? 'text-primary' : 'text-slate-400'}`}>
                    <Home className="w-6 h-6" />
                </Link>
                <Link to="/compare" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/compare') ? 'text-primary' : 'text-slate-400'}`}>
                    <GitCompare className="w-6 h-6" />
                </Link>
                <Link to="/favorites" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/favorites') ? 'text-primary' : 'text-slate-400'}`}>
                    <Heart className="w-6 h-6" />
                </Link>
                <Link to="/notifications" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/notifications') ? 'text-primary' : 'text-slate-400'}`}>
                    <Bell className="w-6 h-6" />
                </Link>
                <Link to="/inbox" className={`flex flex-col items-center gap-1 transition-colors relative ${isActive('/inbox') ? 'text-primary' : 'text-slate-400'}`}>
                    <MessageSquare className="w-6 h-6" />
                    {/* Badge could be added here if there are unread messages */}
                </Link>
                <Link to="/settings" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/settings') ? 'text-primary' : 'text-slate-400'}`}>
                    <Settings className="w-6 h-6" />
                </Link>
            </div>
        </footer>
    );
};

export default TenantMobileNav;
