import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Save, FileText, Layout, Image as ImageIcon, Map } from 'lucide-react';
import { toast } from 'react-hot-toast';

const SiteCMS = () => {
    const [settings, setSettings] = useState<any>({});
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState('legal');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase.from('site_settings').select('*');
            if (error) throw error;
            if (data) {
                const s: any = {};
                data.forEach(item => s[item.key] = item.value);
                setSettings(s);
            }
        } catch (e) {
            toast.error('Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (key: string, value: any) => {
        try {
            const { error } = await supabase
                .from('site_settings')
                .upsert({ key, value, updated_at: new Date().toISOString() });

            if (error) throw error;
            toast.success(`${key.replace('_', ' ')} updated!`);
            fetchSettings();
        } catch (e) {
            toast.error('Save failed');
        }
    };

    if (loading) {
        return <div className="p-20 text-center animate-pulse text-slate-400 font-bold uppercase tracking-widest text-sm">Loading CMS Content...</div>;
    }

    return (
        <div className="space-y-10">
            <div className="flex gap-4">
                {[
                    { id: 'legal', label: 'Legal Pages', icon: FileText },
                    { id: 'home', label: 'Home Control', icon: Layout },
                    { id: 'cities', label: 'City Moderation', icon: Map },
                ].map((sec) => (
                    <button
                        key={sec.id}
                        onClick={() => setActiveSection(sec.id)}
                        className={`px-8 py-4 rounded-2xl flex items-center gap-3 font-black text-sm uppercase tracking-widest transition-all ${activeSection === sec.id ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-white border border-slate-100 text-slate-400 hover:bg-slate-50'}`}
                    >
                        <sec.icon className="w-5 h-5" /> {sec.label}
                    </button>
                ))}
            </div>

            {activeSection === 'legal' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <Card className="p-10 border-none shadow-xl">
                        <div className="flex justify-between items-center mb-10">
                            <h4 className="text-xl font-black text-slate-800">Terms & Conditions</h4>
                            <Button size="sm" onClick={() => handleSave('terms', settings.terms)} className="rounded-xl px-6">
                                <Save className="w-4 h-4 mr-2" /> Save
                            </Button>
                        </div>
                        <textarea
                            value={settings.terms || ''}
                            onChange={(e) => setSettings({ ...settings, terms: e.target.value })}
                            rows={15}
                            className="w-full bg-slate-50 border-none rounded-3xl p-8 font-medium text-slate-700 text-sm focus:ring-4 focus:ring-primary/5"
                            placeholder="Write your terms and conditions here..."
                        />
                    </Card>

                    <Card className="p-10 border-none shadow-xl">
                        <div className="flex justify-between items-center mb-10">
                            <h4 className="text-xl font-black text-slate-800">Privacy Policy</h4>
                            <Button size="sm" onClick={() => handleSave('privacy', settings.privacy)} className="rounded-xl px-6">
                                <Save className="w-4 h-4 mr-2" /> Save
                            </Button>
                        </div>
                        <textarea
                            value={settings.privacy || ''}
                            onChange={(e) => setSettings({ ...settings, privacy: e.target.value })}
                            rows={15}
                            className="w-full bg-slate-50 border-none rounded-3xl p-8 font-medium text-slate-700 text-sm focus:ring-4 focus:ring-primary/5"
                            placeholder="Write your privacy policy here..."
                        />
                    </Card>
                </div>
            )}

            {activeSection === 'home' && (
                <Card className="p-10 border-none shadow-xl">
                    <h4 className="text-xl font-black text-slate-800 mb-10">Banner Control</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Hero Title</label>
                                <input
                                    type="text"
                                    value={settings.hero_title || ''}
                                    onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-black text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Hero Image URL</label>
                                <div className="flex gap-4">
                                    <input
                                        type="text"
                                        value={settings.hero_image || ''}
                                        onChange={(e) => setSettings({ ...settings, hero_image: e.target.value })}
                                        className="flex-1 px-6 py-4 rounded-2xl bg-slate-50 border-none font-medium text-slate-600"
                                    />
                                    <Button variant="outline" className="rounded-2xl h-14 w-14 p-0">
                                        <ImageIcon className="w-5 h-5" />
                                    </Button>
                                </div>
                            </div>
                            <Button onClick={() => handleSave('home_hero', { title: settings.hero_title, image: settings.hero_image })} className="w-full h-14 rounded-2xl">Update Home Page</Button>
                        </div>
                        <div className="bg-slate-100 rounded-[40px] flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-200">
                            <ImageIcon className="w-16 h-16 text-slate-300 mb-4" />
                            <p className="text-slate-400 font-bold text-center">Preview not available for custom URLs. Upload to Supabase Storage for better control.</p>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
};

export default SiteCMS;
