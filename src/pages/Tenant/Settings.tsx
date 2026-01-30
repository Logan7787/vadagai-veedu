import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { User, Phone, Mail, Settings, ChevronRight, LogOut, Shield, Bell, HelpCircle, Camera, Save, FileText, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

const TenantSettings = () => {
    const navigate = useNavigate();
    const { user, profile, signOut } = useAuth();
    const [loading, setLoading] = useState(false);
    const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
    });

    const [legalContent, setLegalContent] = useState({ terms: '', privacy: '' });
    const [loadingLegal, setLoadingLegal] = useState(false);

    useEffect(() => {
        if (profile) {
            setFormData({
                full_name: profile.full_name || '',
                phone: profile.phone || '',
            });
        }
    }, [profile]);

    const fetchLegalDocs = async () => {
        setLoadingLegal(true);
        try {
            const { data, error } = await supabase
                .from('site_settings')
                .select('*')
                .in('key', ['terms', 'privacy']);

            if (data && !error) {
                const content: any = {};
                data.forEach(item => content[item.key] = item.value);
                setLegalContent(content);
            }
        } catch (e) {
            console.error('Failed to load legal content');
        } finally {
            setLoadingLegal(false);
        }
    };

    const handleUpdateProfile = async () => {
        if (!profile?.id) return;
        setLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: formData.full_name,
                    phone: formData.phone,
                })
                .eq('id', profile.id);

            if (error) throw error;
            toast.success('Profile updated successfully');
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    const menuItems = [
        { icon: Bell, label: 'Notifications', description: 'Alerts & communications', color: 'text-blue-500', bg: 'bg-blue-50' },
        { icon: Shield, label: 'Security', description: 'Privacy & password', color: 'text-purple-500', bg: 'bg-purple-50' },
        { icon: HelpCircle, label: 'Support', description: 'Help & feedback', color: 'text-amber-500', bg: 'bg-amber-50' },
        {
            icon: FileText,
            label: 'Legal Information',
            description: 'Terms & Privacy Policy',
            color: 'text-slate-500',
            bg: 'bg-slate-50',
            onClick: () => {
                setIsLegalModalOpen(true);
                fetchLegalDocs();
            }
        },
    ];

    return (
        <div className="bg-slate-50 font-sans p-6 md:p-12 min-h-screen">
            <div className="mb-10">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Settings</h1>
                <p className="text-slate-500 font-medium mt-2">Manage your account and preferences</p>
            </div>

            <main className="max-w-3xl">
                {/* Profile Section */}
                <section className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-8 mb-8 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                        <Settings className="w-32 h-32" />
                    </div>

                    <div className="flex flex-col items-center mb-10">
                        <div className="relative group">
                            <div className="w-24 h-24 bg-primary/5 rounded-[32px] flex items-center justify-center border-4 border-white shadow-xl">
                                <User className="w-12 h-12 text-primary" />
                            </div>
                            <button className="absolute -bottom-1 -right-1 p-2 bg-primary text-white rounded-xl shadow-lg hover:scale-110 transition-all border-2 border-white">
                                <Camera className="w-4 h-4" />
                            </button>
                        </div>
                        <h2 className="text-xl font-black text-slate-900 mt-4 tracking-tight">{profile?.full_name || 'Guest User'}</h2>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Premium Tenant</p>
                    </div>

                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                    <input
                                        type="text"
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                        className="w-full bg-slate-50 border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 transition-all"
                                        placeholder="Enter your name"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full bg-slate-50 border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 transition-all"
                                        placeholder="Enter phone number"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                <input
                                    type="email"
                                    value={user?.email || ''}
                                    disabled
                                    className="w-full bg-slate-50 border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-bold opacity-50 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <Button
                            onClick={handleUpdateProfile}
                            disabled={loading}
                            className="w-full h-16 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all gap-2"
                        >
                            {loading ? 'Saving...' : (
                                <>
                                    <Save className="w-4 h-4" />
                                    Save Profile Changes
                                </>
                            )}
                        </Button>
                    </div>
                </section>

                {/* Account Menu */}
                <section className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden mb-8">
                    {menuItems.map((item, idx) => (
                        <button
                            key={idx}
                            onClick={item.onClick}
                            className={`w-full p-6 flex items-center justify-between hover:bg-slate-50 transition-colors ${idx !== menuItems.length - 1 ? 'border-b border-slate-50' : ''}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center shadow-inner`}>
                                    <item.icon className="w-6 h-6" />
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-slate-800 tracking-tight">{item.label}</h4>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.description}</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-300" />
                        </button>
                    ))}
                </section>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="w-full p-6 bg-red-50 text-red-500 rounded-[32px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:bg-red-500 hover:text-white transition-all group"
                >
                    <div className="p-2 bg-white rounded-xl shadow-sm group-hover:bg-red-400/20 group-hover:text-white transition-colors">
                        <LogOut className="w-4 h-4" />
                    </div>
                    Logout Account
                </button>
            </main>

            {/* Non-mandatory legal modal for viewing */}
            <AnimatePresence>
                {isLegalModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsLegalModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden relative flex flex-col max-h-[90vh]"
                        >
                            <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-slate-100 rounded-2xl text-slate-500">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Legal Documents</h2>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Terms & Privacy Policy</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsLegalModalOpen(false)}
                                    className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
                                <div className="space-y-12">
                                    <section>
                                        <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                                            <div className="w-1.5 h-6 bg-primary rounded-full" />
                                            Terms & Conditions
                                        </h3>
                                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                                            {loadingLegal ? (
                                                <div className="space-y-2 animate-pulse">
                                                    <div className="h-4 bg-slate-200 rounded w-full" />
                                                    <div className="h-4 bg-slate-200 rounded w-5/6" />
                                                </div>
                                            ) : (
                                                <p className="whitespace-pre-wrap text-sm text-slate-600 font-medium leading-relaxed">
                                                    {legalContent.terms || 'Latest Terms updated on 01.02.2026. Please contact support for details.'}
                                                </p>
                                            )}
                                        </div>
                                    </section>

                                    <section>
                                        <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                                            <div className="w-1.5 h-6 bg-primary rounded-full" />
                                            Privacy Policy
                                        </h3>
                                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                                            {loadingLegal ? (
                                                <div className="space-y-2 animate-pulse">
                                                    <div className="h-4 bg-slate-200 rounded w-full" />
                                                    <div className="h-4 bg-slate-200 rounded w-5/6" />
                                                </div>
                                            ) : (
                                                <p className="whitespace-pre-wrap text-sm text-slate-600 font-medium leading-relaxed">
                                                    {legalContent.privacy || 'Your privacy is important to us. We collect minimal data required for platform operation.'}
                                                </p>
                                            )}
                                        </div>
                                    </section>
                                </div>
                            </div>

                            <div className="p-8 border-t border-slate-100 bg-white shrink-0">
                                <Button
                                    onClick={() => setIsLegalModalOpen(false)}
                                    className="w-full h-16 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest text-xs"
                                >
                                    Close Documents
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TenantSettings;
