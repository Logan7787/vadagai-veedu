import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../hooks/useAuth';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Card } from '../../../components/ui/Card';
import {
    ArrowRight, CheckCircle2, Image as ImageIcon,
    Sparkles, X, Loader2, Home, MapPin, ShieldCheck, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { storageService } from '../../../services/storageService';

interface ListingFormProps {
    propertyId?: string;
    onComplete: () => void;
}

const ListingForm = ({ propertyId, onComplete }: ListingFormProps) => {
    const { profile } = useAuth();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        type: '2BHK',
        rent_amount: '',
        deposit_amount: '',
        address: '',
        city: '',
        pincode: '',
        furnishing_status: 'unfurnished' as any,
        owner_type: 'individual' as any,
        move_in_tags: [] as string[],
        facilities: [] as string[],
        photos: [] as string[],
        location_lat: null as number | null,
        location_lng: null as number | null,
        terms_accepted: false,
        status: 'pending',
        expiry_date: ''
    });
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

    useEffect(() => {
        if (propertyId) {
            fetchProperty();
        }
    }, [propertyId]);

    const fetchProperty = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .eq('id', propertyId)
                .single();
            if (error) throw error;
            if (data) {
                setFormData({
                    title: data.title,
                    type: data.type,
                    rent_amount: data.rent_amount.toString(),
                    deposit_amount: data.deposit_amount.toString(),
                    address: data.address,
                    city: data.city,
                    pincode: data.pincode,
                    furnishing_status: data.furnishing_status,
                    owner_type: data.owner_type,
                    move_in_tags: data.move_in_tags || [],
                    facilities: data.facilities || [],
                    photos: data.photos || [],
                    location_lat: data.location_lat,
                    location_lng: data.location_lng,
                    terms_accepted: true,
                    status: data.status,
                    expiry_date: data.expiry_date
                });
            }
        } catch (e) {
            toast.error('Failed to load property details');
        } finally {
            setLoading(false);
        }
    };

    const propertyTypes = ['Room', '1BHK', '2BHK', '3BHK', '4BHK+', 'Villa', 'Office'];
    const facilitiesList = ['Parking', 'Water Supply', 'Power Backup', 'Wifi', 'Gated Community', 'Lift', 'CCTV', 'Security'];
    const tagsList = ['Immediate', 'Family only', 'Bachelor allowed', 'Pets allowed', 'Veg only'];

    const handleToggle = (list: string[], item: string, key: 'facilities' | 'move_in_tags') => {
        setFormData(prev => ({
            ...prev,
            [key]: list.includes(item) ? list.filter(i => i !== item) : [...list, item]
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (selectedFiles.length + files.length + formData.photos.length > 5) {
            toast.error('Maximum 5 images allowed');
            return;
        }
        setSelectedFiles(prev => [...prev, ...files]);
    };

    const removePhoto = (idx: number, isExisting: boolean) => {
        if (isExisting) {
            setFormData(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }));
        } else {
            setSelectedFiles(prev => prev.filter((_, i) => i !== idx));
        }
    };

    const handleGetLocation = () => {
        toast.loading('Capturing location...', { id: 'geo' });
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setFormData(prev => ({ ...prev, location_lat: pos.coords.latitude, location_lng: pos.coords.longitude }));
                toast.success('Location captured!', { id: 'geo' });
            },
            () => toast.error('Failed to capture location', { id: 'geo' })
        );
    };

    const handleSubmit = async () => {
        if (!formData.terms_accepted) return toast.error('Please accept the terms');
        setLoading(true);
        try {
            let uploadedPhotos = [...formData.photos];
            if (selectedFiles.length > 0) {
                setUploading(true);
                const uploadPromises = selectedFiles.map(file => storageService.uploadPropertyImage(file, profile?.id || 'anonymous'));
                const newPhotos = await Promise.all(uploadPromises);
                uploadedPhotos = [...uploadedPhotos, ...newPhotos];
            }

            const payload = {
                ...formData,
                rent_amount: parseFloat(formData.rent_amount),
                deposit_amount: parseFloat(formData.deposit_amount),
                photos: uploadedPhotos,
                owner_id: profile?.id,
                status: propertyId ? formData.status : 'pending',
                expiry_date: propertyId ? formData.expiry_date : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            };

            // @ts-ignore
            delete payload.terms_accepted;

            const { error } = propertyId
                ? await supabase.from('properties').update(payload).eq('id', propertyId)
                : await supabase.from('properties').insert([payload]);

            if (error) throw error;
            toast.success(propertyId ? 'Property updated!' : 'Property submitted for approval!');
            onComplete();
        } catch (e) {
            toast.error('Submission failed');
        } finally {
            setLoading(false);
            setUploading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10">
            {/* Progress Bar */}
            <div className="flex justify-between items-center px-4 relative">
                <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-100 -translate-y-1/2 -z-0" />
                {[1, 2, 3].map(s => (
                    <div key={s} className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black relative z-10 transition-all duration-500 shadow-xl ${step >= s ? 'bg-primary text-white shadow-primary/20' : 'bg-white text-slate-300 border border-slate-100 shadow-slate-200/50'}`}>
                        {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
                    </div>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.div key="s1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <Card className="p-10 border-none shadow-2xl shadow-slate-200/50 space-y-8">
                            <header className="flex items-center gap-6">
                                <div className="p-4 bg-emerald-50 text-emerald-600 rounded-[28px]">
                                    <Home className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">Core Details</h3>
                                    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Property basics and pricing</p>
                                </div>
                            </header>

                            <div className="space-y-6">
                                <Input label="Listing Title" placeholder="e.g. Spacious 2BHK in Madurai" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {propertyTypes.map(t => (
                                        <button key={t} onClick={() => setFormData({ ...formData, type: t })} className={`py-4 px-2 rounded-2xl border-2 font-black text-xs uppercase tracking-widest transition-all ${formData.type === t ? 'border-primary bg-primary/5 text-primary' : 'border-slate-50 text-slate-400 hover:border-slate-200'}`}>
                                            {t}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input label="Monthly Rent (₹)" type="number" placeholder="10000" value={formData.rent_amount} onChange={e => setFormData({ ...formData, rent_amount: e.target.value })} />
                                    <Input label="Deposit (₹)" type="number" placeholder="50000" value={formData.deposit_amount} onChange={e => setFormData({ ...formData, deposit_amount: e.target.value })} />
                                </div>

                                <div className="flex gap-4">
                                    <Button onClick={() => setStep(2)} className="flex-1 py-6 rounded-2xl font-black text-lg shadow-xl shadow-primary/20">
                                        Next Step <ArrowRight className="ml-2 w-6 h-6" />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div key="s2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <Card className="p-10 border-none shadow-2xl shadow-slate-200/50 space-y-8">
                            <header className="flex items-center gap-6">
                                <div className="p-4 bg-blue-50 text-blue-600 rounded-[28px]">
                                    <MapPin className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">Location & Amenities</h3>
                                    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Accessibility and features</p>
                                </div>
                            </header>

                            <div className="space-y-6">
                                <Input label="Full Address" placeholder="Street, Area, etc." value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                                <div className="grid grid-cols-2 gap-6">
                                    <Input label="City" placeholder="Madurai" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
                                    <Input label="Pincode" placeholder="625020" value={formData.pincode} onChange={e => setFormData({ ...formData, pincode: e.target.value })} />
                                </div>

                                <div className="p-4 bg-slate-50 rounded-2xl border border-dotted border-slate-200 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <MapPin className="w-5 h-5 text-slate-400" />
                                        <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Precision Map Location</span>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={handleGetLocation} className="rounded-xl h-10 px-6 font-black text-[10px] uppercase border-slate-200 tracking-widest">
                                        {formData.location_lat ? 'Captured ✓' : 'Pin Location'}
                                    </Button>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none">Facilities Provided</p>
                                    <div className="flex flex-wrap gap-2">
                                        {facilitiesList.map(f => (
                                            <button key={f} onClick={() => handleToggle(formData.facilities, f, 'facilities')} className={`px-4 py-2 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest transition-all ${formData.facilities.includes(f) ? 'border-primary bg-primary/5 text-primary' : 'border-slate-50 text-slate-400 hover:border-slate-200'}`}>
                                                {f}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none">Move-in Tags</p>
                                    <div className="flex flex-wrap gap-2">
                                        {tagsList.map(t => (
                                            <button key={t} onClick={() => handleToggle(formData.move_in_tags, t, 'move_in_tags')} className={`px-4 py-2 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest transition-all ${formData.move_in_tags.includes(t) ? 'border-primary bg-primary/10 text-primary shadow-lg shadow-primary/5' : 'border-slate-50 text-slate-400 hover:border-slate-200'}`}>
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <Button onClick={() => setStep(1)} variant="outline" className="flex-1 py-6 rounded-2xl font-black text-lg">Back</Button>
                                    <Button onClick={() => setStep(3)} className="flex-[2] py-6 rounded-2xl font-black text-lg shadow-xl shadow-primary/20">
                                        Continue <ArrowRight className="ml-2 w-6 h-6" />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div key="s3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                        <Card className="p-10 border-none shadow-2xl shadow-slate-200/50 space-y-8 relative overflow-hidden">
                            <header className="flex items-center gap-6 relative z-10">
                                <div className="p-4 bg-amber-50 text-amber-600 rounded-[28px]">
                                    <ImageIcon className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">Visuals & Submission</h3>
                                    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Photos and verification</p>
                                </div>
                            </header>

                            <div className="space-y-8 relative z-10">
                                <div onClick={() => document.getElementById('file-up')?.click()} className="aspect-video rounded-[40px] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all group">
                                    <input type="file" id="file-up" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                                    <div className="p-6 bg-slate-50 rounded-full group-hover:scale-110 transition-transform mb-4">
                                        <ImageIcon className="w-10 h-10 text-slate-300" />
                                    </div>
                                    <p className="text-lg font-black text-slate-800 tracking-tight">Upload Property Photos</p>
                                    <p className="text-xs text-slate-400 font-bold uppercase mt-1 tracking-widest">Up to 5 high-quality images</p>
                                </div>

                                {(formData.photos.length > 0 || selectedFiles.length > 0) && (
                                    <div className="grid grid-cols-5 gap-3">
                                        {formData.photos.map((url, i) => (
                                            <div key={i} className="aspect-square rounded-2xl overflow-hidden relative group border border-slate-100">
                                                <img src={url} alt="" className="w-full h-full object-cover" />
                                                <button onClick={() => removePhoto(i, true)} className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all"><X className="w-3 h-3" /></button>
                                            </div>
                                        ))}
                                        {selectedFiles.map((file, i) => (
                                            <div key={i} className="aspect-square rounded-2xl overflow-hidden relative group border border-primary/20 bg-primary/5">
                                                <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                                                <button onClick={() => removePhoto(i, false)} className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all"><X className="w-3 h-3" /></button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="p-6 bg-emerald-50 rounded-[28px] border border-emerald-100 flex gap-4">
                                    <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-1" />
                                    <div>
                                        <p className="text-sm font-black text-emerald-900 mb-1 italic">Quality Assurance</p>
                                        <p className="text-xs text-emerald-700/80 font-medium leading-relaxed">
                                            Your listing will be moderated within 2 hours. Active for 30 days once approved.
                                        </p>
                                    </div>
                                </div>

                                <label className="flex items-start gap-3 p-6 bg-slate-50 rounded-[28px] cursor-pointer">
                                    <input type="checkbox" checked={formData.terms_accepted} onChange={e => setFormData({ ...formData, terms_accepted: e.target.checked })} className="mt-1 w-5 h-5 rounded-lg border-slate-300 text-primary focus:ring-offset-0" />
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-relaxed">
                                        I certify that I am the owner/authorized agent and the pricing is compliant with platform standards.
                                    </p>
                                </label>

                                <div className="flex gap-4">
                                    <Button onClick={() => setStep(2)} variant="outline" className="flex-1 py-6 rounded-2xl font-black text-lg">Back</Button>
                                    <Button onClick={handleSubmit} disabled={loading || uploading} className="flex-[2] py-6 rounded-2xl font-black text-lg shadow-xl shadow-primary/20">
                                        {loading ? <><Loader2 className="w-6 h-6 mr-2 animate-spin" /> {uploading ? 'Processing Photos...' : 'Publishing...'}</> : <><Sparkles className="w-6 h-6 mr-2" /> Publish Listing</>}
                                    </Button>
                                </div>
                            </div>
                            <Info className="absolute -bottom-10 -right-10 w-40 h-40 text-slate-50" />
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ListingForm;
