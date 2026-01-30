import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { ArrowLeft, ArrowRight, CheckCircle2, Image as ImageIcon, Sparkles, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { storageService } from '../../services/storageService';
import { useEffect } from 'react';

const AddProperty = () => {
    const navigate = useNavigate();
    const { profile } = useAuth();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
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
    });
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [uploading, setUploading] = useState(false);

    const propertyTypes = ['1BHK', '2BHK', '3BHK', 'Room', 'Villa', 'Office'];
    const commonFacilities = ['Parking', 'Water', 'Power Backup', 'Wifi', 'Gated Community', 'Lift'];

    const handleFacilityToggle = (fac: string) => {
        setFormData(prev => ({
            ...prev,
            facilities: prev.facilities.includes(fac)
                ? prev.facilities.filter(f => f !== fac)
                : [...prev.facilities, fac]
        }));
    };

    const handleTagToggle = (tag: string) => {
        setFormData(prev => ({
            ...prev,
            move_in_tags: prev.move_in_tags.includes(tag)
                ? prev.move_in_tags.filter(t => t !== tag)
                : [...prev.move_in_tags, tag]
        }));
    };

    // Pincode Auto-fill Logic
    useEffect(() => {
        const fetchCityFromPincode = async () => {
            if (formData.pincode.length === 6) {
                try {
                    const response = await fetch(`https://api.postalpincode.in/pincode/${formData.pincode}`);
                    const data = await response.json();
                    if (data[0].Status === 'Success') {
                        const district = data[0].PostOffice[0].District;
                        setFormData(prev => ({ ...prev, city: district }));
                        toast.success(`Location identified as ${district}`);
                    }
                } catch (e) {
                    console.error('Pincode fetch failed', e);
                }
            }
        };
        fetchCityFromPincode();
    }, [formData.pincode]);

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation is not supported by your browser');
            return;
        }

        toast.loading('Capturing location...', { id: 'geo' });
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setFormData(prev => ({
                    ...prev,
                    location_lat: position.coords.latitude,
                    location_lng: position.coords.longitude
                }));
                toast.success('Location captured successfully!', { id: 'geo' });
            },
            () => {
                toast.error('Failed to capture location. Please check permissions.', { id: 'geo' });
            }
        );
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (selectedFiles.length + files.length > 5) {
            toast.error('Maximum 5 images allowed');
            return;
        }
        setSelectedFiles(prev => [...prev, ...files]);
    };

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleNext = () => setStep(prev => Math.min(prev + 1, 3));
    const handleBack = () => setStep(prev => Math.max(prev - 1, 1));

    const handleSubmit = async () => {
        if (!profile) return;
        setLoading(true);
        try {
            // Upload images first
            let uploadedPhotos: string[] = [];
            if (selectedFiles.length > 0) {
                setUploading(true);
                const uploadPromises = selectedFiles.map(file =>
                    storageService.uploadPropertyImage(file, profile.id)
                );
                uploadedPhotos = await Promise.all(uploadPromises);
            }

            const { error } = await supabase.from('properties').insert({
                owner_id: profile.id,
                title: formData.title,
                type: formData.type,
                rent_amount: parseFloat(formData.rent_amount),
                deposit_amount: parseFloat(formData.deposit_amount),
                address: formData.address,
                city: formData.city,
                pincode: formData.pincode,
                furnishing_status: formData.furnishing_status,
                owner_type: formData.owner_type,
                move_in_tags: formData.move_in_tags,
                facilities: formData.facilities,
                location_lat: formData.location_lat,
                location_lng: formData.location_lng,
                photos: uploadedPhotos.length > 0 ? uploadedPhotos : [
                    'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=800'
                ],
                status: 'pending',
                expiry_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                terms_accepted: formData.terms_accepted
            });

            if (error) throw error;
            toast.success('Property submitted for approval!');
            navigate('/owner');
        } catch (e: any) {
            toast.error('Failed to submit property');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                <button
                    onClick={() => navigate('/owner')}
                    className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 font-bold transition-all"
                >
                    <ArrowLeft className="w-5 h-5" /> Cancel Listing
                </button>

                {/* Progress Header */}
                <div className="flex justify-between items-center mb-12 px-4">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center flex-1 last:flex-none">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-lg ${step >= s ? 'bg-primary text-white' : 'bg-slate-200 text-slate-400'}`}>
                                {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
                            </div>
                            {s < 3 && <div className={`h-1 flex-grow mx-4 rounded-full ${step > s ? 'bg-primary' : 'bg-slate-200'}`} />}
                        </div>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <Card className="p-8 md:p-12">
                                <div className="max-w-xl mx-auto space-y-8">
                                    <header>
                                        <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Basic Information</h2>
                                        <p className="text-slate-500 font-medium">Let's start with the core details of your property.</p>
                                    </header>

                                    <Input
                                        label="Listing Title"
                                        placeholder="e.g. Luxury 2BHK with City View"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    />

                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-slate-700 ml-1">Property Type</label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {propertyTypes.map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setFormData({ ...formData, type })}
                                                    className={`py-4 px-4 rounded-2xl border-2 font-bold transition-all ${formData.type === type ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 hover:border-slate-200 text-slate-500'}`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Input
                                            label="Monthly Rent (₹)"
                                            type="number"
                                            placeholder="12000"
                                            value={formData.rent_amount}
                                            onChange={e => setFormData({ ...formData, rent_amount: e.target.value })}
                                        />
                                        <Input
                                            label="Deposit Amount (₹)"
                                            type="number"
                                            placeholder="50000"
                                            value={formData.deposit_amount}
                                            onChange={e => setFormData({ ...formData, deposit_amount: e.target.value })}
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-slate-700 ml-1">Owner Type</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {['individual', 'builder', 'broker'].map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setFormData({ ...formData, owner_type: type as any })}
                                                    className={`py-3 px-2 rounded-xl border-2 font-bold transition-all capitalize text-xs ${formData.owner_type === type ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-500'}`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <Button onClick={handleNext} className="w-full py-6 rounded-2xl text-lg font-bold">
                                        Next Section <ArrowRight className="ml-2 w-5 h-5" />
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <Card className="p-8 md:p-12">
                                <div className="max-w-xl mx-auto space-y-8">
                                    <header>
                                        <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Location & Facilities</h2>
                                        <p className="text-slate-500 font-medium">Where is your property and what does it offer?</p>
                                    </header>

                                    <Input
                                        label="Full Address"
                                        placeholder="House No, Street Name, Area..."
                                        value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Input
                                            label="City"
                                            placeholder="e.g. Madurai"
                                            value={formData.city}
                                            onChange={e => setFormData({ ...formData, city: e.target.value })}
                                        />
                                        <Input
                                            label="Pincode"
                                            placeholder="625020"
                                            value={formData.pincode}
                                            onChange={e => setFormData({ ...formData, pincode: e.target.value })}
                                        />
                                    </div>

                                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <p className="text-sm font-bold text-slate-700 mb-1">Live Map Pin</p>
                                            <p className="text-xs text-slate-500 font-medium">Use your current location for better accuracy.</p>
                                        </div>
                                        <Button
                                            variant={formData.location_lat ? "secondary" : "outline"}
                                            onClick={handleGetLocation}
                                            className="rounded-xl px-4 py-2 text-xs h-auto"
                                        >
                                            {formData.location_lat ? "Location Saved!" : "Pin Current Location"}
                                        </Button>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-slate-700 ml-1">Furnishing Status</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {['unfurnished', 'semi-furnished', 'fully-furnished'].map(status => (
                                                <button
                                                    key={status}
                                                    onClick={() => setFormData({ ...formData, furnishing_status: status as any })}
                                                    className={`py-3 px-2 rounded-xl border-2 font-bold transition-all capitalize text-xs ${formData.furnishing_status === status ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-500'}`}
                                                >
                                                    {status.split('-')[0]}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="block text-sm font-semibold text-slate-700 ml-1">Move-in Availability</label>
                                        <div className="flex flex-wrap gap-2">
                                            {['Immediate', 'Family Only', 'Bachelors Allowed', 'Pets Allowed'].map(tag => (
                                                <button
                                                    key={tag}
                                                    onClick={() => handleTagToggle(tag)}
                                                    className={`px-4 py-2 rounded-full border-2 font-bold text-xs transition-all ${formData.move_in_tags.includes(tag) ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-500'}`}
                                                >
                                                    {tag}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="block text-sm font-semibold text-slate-700 ml-1">Facilities Provided</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {commonFacilities.map(fac => (
                                                <button
                                                    key={fac}
                                                    onClick={() => handleFacilityToggle(fac)}
                                                    className={`flex items-center gap-3 p-4 rounded-2xl border-2 font-bold transition-all ${formData.facilities.includes(fac) ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-500'}`}
                                                >
                                                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${formData.facilities.includes(fac) ? 'bg-primary border-primary text-white' : 'border-slate-200'}`}>
                                                        {formData.facilities.includes(fac) && <CheckCircle2 className="w-3 h-3" />}
                                                    </div>
                                                    {fac}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <Button onClick={handleBack} variant="outline" className="flex-1 py-6 rounded-2xl text-lg">
                                            Back
                                        </Button>
                                        <Button onClick={handleNext} className="flex-[2] py-6 rounded-2xl text-lg font-bold">
                                            Add Photos <ArrowRight className="ml-2 w-5 h-5" />
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <Card className="p-8 md:p-12 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 text-primary/10">
                                    <Sparkles className="w-40 h-40" />
                                </div>

                                <div className="max-w-xl mx-auto space-y-8 relative z-10">
                                    <header>
                                        <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Final Step</h2>
                                        <p className="text-slate-500 font-medium">Add some photos to wow potential tenants.</p>
                                    </header>

                                    <div
                                        onClick={() => document.getElementById('image-upload')?.click()}
                                        className="aspect-video rounded-[32px] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center text-slate-400 p-8 hover:bg-slate-50 hover:border-primary/20 transition-all cursor-pointer relative"
                                    >
                                        <input
                                            type="file"
                                            id="image-upload"
                                            multiple
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleFileChange}
                                        />
                                        <div className="bg-slate-100 p-6 rounded-full mb-4">
                                            <ImageIcon className="w-12 h-12" />
                                        </div>
                                        <p className="font-bold text-lg mb-1 text-slate-600 underline">Upload Photos</p>
                                        <p className="text-sm">Minimum 0 - Maximum 5 images</p>
                                    </div>

                                    {/* Selected Previews */}
                                    {selectedFiles.length > 0 && (
                                        <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                                            {selectedFiles.map((file, idx) => (
                                                <div key={idx} className="aspect-square rounded-2xl overflow-hidden relative group border border-slate-100">
                                                    <img
                                                        src={URL.createObjectURL(file)}
                                                        className="w-full h-full object-cover"
                                                        alt="preview"
                                                    />
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            removeFile(idx);
                                                        }}
                                                        className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="bg-yellow-50 border border-yellow-100 rounded-2xl p-6 text-yellow-800 text-sm">
                                        <p className="font-bold mb-1 tracking-tight">💡 Pro Tip:</p>
                                        High-quality photos of the living room, kitchen, and bathroom increase leads by up to 80% in India.
                                    </div>

                                    <label className="flex items-start gap-3 p-4 border border-slate-100 rounded-2xl cursor-pointer hover:bg-slate-50 transition-colors">
                                        <input
                                            type="checkbox"
                                            className="mt-1 w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                                            checked={formData.terms_accepted}
                                            onChange={e => setFormData({ ...formData, terms_accepted: e.target.checked })}
                                        />
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                            I agree to the <span className="text-primary hover:underline">Terms & Conditions</span> and confirm that all information provided is accurate. Listings are active for 30 days.
                                        </p>
                                    </label>

                                    <div className="flex gap-4">
                                        <Button onClick={handleBack} variant="outline" className="flex-1 py-6 rounded-2xl text-lg">
                                            Back
                                        </Button>
                                        <Button
                                            onClick={handleSubmit}
                                            disabled={loading || uploading}
                                            className="flex-[2] py-6 rounded-2xl text-lg font-bold"
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                    {uploading ? 'Uploading Photos...' : 'Submitting...'}
                                                </>
                                            ) : 'Post Listing'}
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AddProperty;

