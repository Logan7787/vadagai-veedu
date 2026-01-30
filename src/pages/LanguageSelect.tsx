import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Languages } from 'lucide-react';

const LanguageSelect = () => {
    const { i18n } = useTranslation();
    const navigate = useNavigate();

    const selectLanguage = (lang: string) => {
        i18n.changeLanguage(lang);
        localStorage.setItem('i18nextLng', lang);
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full text-center"
            >
                {/* Logo Section */}
                <div className="mb-12">
                    <motion.div
                        initial={{ y: -20 }}
                        animate={{ y: 0 }}
                        className="inline-block p-4 bg-primary/10 rounded-[32px] text-primary mb-6"
                    >
                        <Languages className="w-12 h-12" />
                    </motion.div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">VADAGAI VEEDU</h1>
                    <p className="text-primary font-bold tracking-widest text-sm uppercase">வாடகை வீடு - தேடல் இங்கே தொடங்கும்</p>
                </div>

                <div className="glass-morphism p-8 rounded-[40px] shadow-2xl border border-white/40">
                    <h2 className="text-xl font-bold text-slate-800 mb-8">Choose your language</h2>

                    <div className="space-y-4">
                        <button
                            onClick={() => selectLanguage('en')}
                            className="w-full p-6 bg-white border-2 border-slate-100 rounded-3xl hover:border-primary hover:shadow-xl transition-all group flex items-center justify-between"
                        >
                            <span className="text-lg font-bold text-slate-700 group-hover:text-slate-900">English</span>
                            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                <div className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-primary" />
                            </div>
                        </button>

                        <button
                            onClick={() => selectLanguage('ta')}
                            className="w-full p-6 bg-white border-2 border-slate-100 rounded-3xl hover:border-primary hover:shadow-xl transition-all group flex items-center justify-between"
                        >
                            <span className="text-lg font-bold text-slate-700 group-hover:text-slate-900 font-tamil">தமிழ்</span>
                            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                <div className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-primary" />
                            </div>
                        </button>
                    </div>

                    <p className="mt-8 text-slate-400 text-xs font-medium uppercase tracking-widest">
                        You can change this later in settings
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default LanguageSelect;
