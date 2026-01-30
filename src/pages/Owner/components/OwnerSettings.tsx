import { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { User, Shield, Bell, CreditCard, FileText, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../../lib/supabase';

const OwnerSettings = () => {
    const { profile } = useAuth();
    const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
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

    const handleSave = async () => {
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
            toast.error(error.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl space-y-10">
            <header>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Account Settings</h3>
                <p className="text-sm text-slate-500 font-medium">Manage your profile, notifications, and security.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="md:col-span-2 space-y-6">
                    <Card className="p-8 border-none shadow-xl shadow-slate-200/50">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 bg-primary/10 text-primary rounded-xl">
                                <User className="w-6 h-6" />
                            </div>
                            <h4 className="font-black text-slate-900 tracking-tight">Personal Information</h4>
                        </div>

                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Full Name"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                />
                                <Input
                                    label="Phone Number"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                            <Input label="Email Address" value={profile?.id ? `${profile.id}@vadagaiveedu.in` : ''} disabled />
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Email changes require support verification.</p>
                        </div>
                    </Card>

                    <Card className="p-8 border-none shadow-xl shadow-slate-200/50">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                <Bell className="w-6 h-6" />
                            </div>
                            <h4 className="font-black text-slate-900 tracking-tight">Notification Preferences</h4>
                        </div>

                        <div className="space-y-4">
                            {[
                                { title: 'New Leads', desc: 'When a tenant messages or favorites your property' },
                                { title: 'Security Alerts', desc: 'Login attempts and password changes' },
                                { title: 'Marketing Offers', desc: 'Updates on subscription discounts and features' }
                            ].map((pref, i) => (
                                <label key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-all border border-transparent hover:border-slate-200">
                                    <div>
                                        <p className="font-black text-slate-800 text-sm">{pref.title}</p>
                                        <p className="text-xs text-slate-500 font-medium">{pref.desc}</p>
                                    </div>
                                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded-lg border-slate-300 text-primary focus:ring-primary focus:ring-offset-0" />
                                </label>
                            ))}
                        </div>
                    </Card>

                    <div className="flex justify-end gap-4">
                        <Button variant="outline" className="rounded-xl px-8" onClick={() => {
                            if (profile) {
                                setFormData({
                                    full_name: profile.full_name || '',
                                    phone: profile.phone || '',
                                });
                            }
                        }}>Discard</Button>
                        <Button
                            onClick={handleSave}
                            disabled={loading}
                            className="rounded-xl px-10 shadow-lg shadow-primary/20"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </div>

                <div className="space-y-6">
                    <Card className="p-8 border-none shadow-xl shadow-slate-200/50 bg-slate-900 text-white relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <Shield className="w-8 h-8 text-primary" />
                                <h4 className="font-black tracking-tight italic">Verified Owner</h4>
                            </div>
                            <p className="text-sm text-slate-400 font-medium leading-relaxed mb-6">
                                Your account is currently verified. You can list up to 5 properties concurrently.
                            </p>
                            <Button variant="outline" className="w-full rounded-xl border-white/20 text-white hover:bg-white/10 font-black text-xs uppercase tracking-widest">
                                View Limits
                            </Button>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
                    </Card>

                    <Card className="p-8 border-none shadow-xl shadow-slate-200/50">
                        <h4 className="font-black text-slate-900 tracking-tight mb-4 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-slate-400" /> Subscription
                        </h4>
                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                            <p className="text-xs font-black text-primary uppercase tracking-widest mb-1">Current Plan</p>
                            <p className="text-lg font-black text-slate-900">Standard Owner</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase mt-2 italic">Renews on Feb 28, 2026</p>
                        </div>
                        <Button variant="ghost" className="w-full mt-4 rounded-xl text-primary font-black text-xs uppercase tracking-widest hover:bg-primary/5">
                            Manage Billing
                        </Button>
                    </Card>

                    <Card className="p-8 border-none shadow-xl shadow-slate-200/50">
                        <h4 className="font-black text-slate-900 tracking-tight mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-slate-400" /> Compliance
                        </h4>
                        <div className="space-y-4">
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                Review our updated platform agreements and privacy policy for owners.
                            </p>
                            <Button
                                onClick={() => {
                                    setIsLegalModalOpen(true);
                                    fetchLegalDocs();
                                }}
                                variant="outline"
                                className="w-full rounded-xl font-black text-[10px] uppercase tracking-widest"
                            >
                                View Legal Docs
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Legal Modal */}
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
                            <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0 text-slate-900">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-slate-100 rounded-2xl text-slate-500">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black tracking-tight">Legal Documents</h2>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Owner Edition</p>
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
                                                    <div className="h-4 bg-slate-100 rounded w-full" />
                                                    <div className="h-4 bg-slate-100 rounded w-5/6" />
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
                                                    <div className="h-4 bg-slate-100 rounded w-full" />
                                                    <div className="h-4 bg-slate-100 rounded w-5/6" />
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

export default OwnerSettings;
