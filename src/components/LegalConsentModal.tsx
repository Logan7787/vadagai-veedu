import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Shield, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Button } from './ui/Button';
import { toast } from 'react-hot-toast';

interface LegalConsentModalProps {
    isOpen: boolean;
    onAccept: () => void;
}

const LegalConsentModal = ({ isOpen, onAccept }: LegalConsentModalProps) => {
    const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');
    const [content, setContent] = useState({ terms: '', privacy: '' });
    const [loading, setLoading] = useState(true);
    const [accepting, setAccepting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchLegalContent();
        }
    }, [isOpen]);

    const fetchLegalContent = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('site_settings')
                .select('*')
                .in('key', ['terms', 'privacy']);

            if (data && !error) {
                const c: any = {};
                data.forEach(item => c[item.key] = item.value);
                setContent(c);
            }
        } catch (e) {
            console.error('Failed to load legal content');
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async () => {
        setAccepting(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase
                .from('profiles')
                .update({ last_accepted_terms_at: new Date().toISOString() })
                .eq('id', user.id);

            if (error) throw error;
            toast.success('Terms accepted. Thank you!');
            onAccept();
        } catch (e: any) {
            console.error('Legal acceptance error:', e);
            toast.error(`Failed to save: ${e.message || 'Please try again.'}`);
        } finally {
            setAccepting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 30 }}
                        className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden relative flex flex-col max-h-[90vh]"
                    >
                        {/* Header */}
                        <div className="p-8 border-b border-slate-100 shrink-0">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-primary/10 rounded-2xl">
                                    <Shield className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Legal Updates</h2>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Please review and accept to continue</p>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => setActiveTab('terms')}
                                    className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'terms' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                >
                                    <FileText className="w-4 h-4" /> Terms & Conditions
                                </button>
                                <button
                                    onClick={() => setActiveTab('privacy')}
                                    className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'privacy' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                >
                                    <Shield className="w-4 h-4" /> Privacy Policy
                                </button>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/50">
                            {loading ? (
                                <div className="space-y-4 animate-pulse">
                                    {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-4 bg-slate-200 rounded-full w-full" />)}
                                </div>
                            ) : (
                                <div className="prose prose-slate max-w-none">
                                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 font-medium">
                                        {activeTab === 'terms' ? content.terms : content.privacy}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-8 border-t border-slate-100 bg-white shrink-0">
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div className="flex-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-loose">
                                        By clicking "I Accept", you agree to our updated legal documents and acknowledge that you have read them.
                                    </p>
                                </div>
                                <Button
                                    onClick={handleAccept}
                                    disabled={accepting || loading}
                                    className="w-full md:w-auto h-16 px-12 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 hover:scale-[1.05] transition-all gap-2"
                                >
                                    {accepting ? 'Processing...' : (
                                        <>
                                            I Accept & Continue <CheckCircle2 className="w-4 h-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default LegalConsentModal;
