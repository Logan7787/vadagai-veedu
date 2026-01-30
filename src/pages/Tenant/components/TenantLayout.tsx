import { useState } from 'react';
import TenantSidebar from './TenantSidebar';
import TenantMobileNav from './TenantMobileNav';
import { useAuth } from '../../../hooks/useAuth';
import { Bell, User, Search } from 'lucide-react';

const TenantLayout = ({ children }: { children: React.ReactNode }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { profile } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Desktop Sidebar */}
            <TenantSidebar
                isOpen={isSidebarOpen}
                toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Desktop Top Header */}
                <header className="hidden md:flex bg-white/80 backdrop-blur-md border-b border-slate-200 px-10 py-6 justify-between items-center sticky top-0 z-40">
                    <div className="flex-1 max-w-xl">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by area, building or amenities..."
                                className="w-full bg-slate-50 border-none rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all shadow-inner"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6 ml-10">
                        <button className="p-3 text-slate-400 hover:text-primary transition-colors relative">
                            <Bell className="w-6 h-6" />
                            <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                        </button>

                        <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
                            <div className="text-right hidden sm:block">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Tenant Account</p>
                                <p className="font-black text-slate-900 leading-none">{profile?.full_name || 'Guest User'}</p>
                            </div>
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shadow-sm overflow-hidden">
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-6 h-6" />
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>

                {/* Mobile Navigation */}
                <TenantMobileNav />
            </div>
        </div>
    );
};

export default TenantLayout;
