import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
    LayoutDashboard, Home, MessageSquare, Settings,
    LogOut, Menu, ChevronRight, User, Bell, Users, Crown
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

// New Sub-components
import OwnerOverview from './components/OwnerOverview.tsx';
import MyListings from './components/MyListings.tsx';
import LeadManager from './components/LeadManager.tsx';
import OwnerInbox from './components/OwnerInbox.tsx';
import OwnerSettings from './components/OwnerSettings.tsx';
import ListingForm from './components/ListingForm.tsx';
import SubscriptionPlan from './components/SubscriptionPlan.tsx';

const OwnerDashboard = () => {
    const { signOut, profile } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const menuItems = [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'listings', label: 'My Listings', icon: Home },
        { id: 'leads', label: 'Interested Tenants', icon: Users, badge: 'New' },
        { id: 'inbox', label: 'Messages', icon: MessageSquare },
        { id: 'subscription', label: 'Subscription', icon: Crown },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex">
            {/* Sidebar */}
            <aside className={`bg-white border-r border-slate-200 transition-all duration-300 ${isSidebarOpen ? 'w-80' : 'w-24'} flex flex-col sticky top-0 h-screen z-50`}>
                <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                    <div className={`flex items-center gap-3 ${!isSidebarOpen && 'hidden'}`}>
                        <div className="p-2 bg-primary rounded-xl text-white shadow-lg shadow-primary/20">
                            <Home className="w-5 h-5" />
                        </div>
                        <span className="font-black text-xl text-slate-900 tracking-tight">Owner Hub</span>
                    </div>
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400">
                        <Menu className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group ${activeTab === item.id ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <item.icon className="w-6 h-6 shrink-0" />
                            {isSidebarOpen && (
                                <div className="flex-1 flex items-center justify-between">
                                    <span className="font-bold">{item.label}</span>
                                    {item.badge && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-black rounded-lg animate-pulse uppercase">{item.badge}</span>}
                                    <ChevronRight className={`w-4 h-4 opacity-0 transition-opacity ${activeTab !== item.id && 'group-hover:opacity-100'}`} />
                                </div>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-100">
                    <button
                        onClick={async () => {
                            await signOut();
                            navigate('/login');
                            toast.success('Logged out');
                        }}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all`}
                    >
                        <LogOut className="w-6 h-6 shrink-0" />
                        {isSidebarOpen && <span className="font-bold text-sm uppercase tracking-widest">Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-10 py-6 flex justify-between items-center shrink-0">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 capitalize tracking-tight">
                            {activeTab.replace('-', ' ')}
                        </h2>
                        <p className="text-sm text-slate-500 font-medium">Vadagai Veedu Owner Portal</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <button className="p-3 text-slate-400 hover:text-primary transition-colors relative">
                            <Bell className="w-6 h-6" />
                            <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                        </button>
                        <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
                            <div className="text-right hidden sm:block">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Owner Account</p>
                                <p className="font-black text-slate-900 leading-none">{profile?.full_name}</p>
                            </div>
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shadow-sm">
                                <User className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50">
                    {activeTab === 'overview' && <OwnerOverview />}
                    {activeTab === 'listings' && <MyListings onTabChange={setActiveTab} />}
                    {activeTab === 'leads' && <LeadManager />}
                    {activeTab === 'inbox' && <OwnerInbox />}
                    {activeTab === 'subscription' && <SubscriptionPlan />}
                    {activeTab === 'settings' && <OwnerSettings />}
                    {activeTab === 'add' && <ListingForm onComplete={() => setActiveTab('listings')} />}
                    {activeTab.startsWith('edit-') && (
                        <ListingForm
                            propertyId={activeTab.replace('edit-', '')}
                            onComplete={() => setActiveTab('listings')}
                        />
                    )}
                </div>
            </main>
        </div>
    );
};

export default OwnerDashboard;

