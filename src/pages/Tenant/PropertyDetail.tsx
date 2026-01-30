import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IndianRupee, MapPin, Share2, Heart, Phone, ArrowLeft, CheckCircle2, User, MessageSquare, Bell, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { propertyService } from '../../services/propertyService';
import { getPublicImageUrl } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-hot-toast';
import { notificationService } from '../../services/notificationService';
import ReportModal from '../../components/ReportModal';

const PropertyDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { profile } = useAuth();
    const [property, setProperty] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isLiked, setIsLiked] = useState(false);
    const [isLiking, setIsLiking] = useState(false);

    const [hasAlert, setHasAlert] = useState(false);
    const [isAlerting, setIsAlerting] = useState(false);
    const [isReportOpen, setIsReportOpen] = useState(false);

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                if (!id) return;
                const data = await propertyService.getPropertyById(id);
                if (data) {
                    setProperty(data);
                    // ... existing view count logic ...
                }

                if (profile) {
                    const { data: liked } = await supabase
                        .from('favorites')
                        .select('id')
                        .eq('user_id', profile.id)
                        .eq('property_id', id)
                        .maybeSingle();
                    if (liked) setIsLiked(true);

                    const { data: alert } = await supabase
                        .from('rent_drop_alerts')
                        .select('id')
                        .eq('user_id', profile.id)
                        .eq('property_id', id)
                        .maybeSingle();
                    if (alert) setHasAlert(true);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchProperty();
    }, [id, profile]);

    const handleAlertToggle = async () => {
        if (!profile) {
            toast.error('Please login to set alerts');
            return;
        }

        setIsAlerting(true);
        try {
            if (hasAlert) {
                await supabase.from('rent_drop_alerts').delete().eq('user_id', profile.id).eq('property_id', id);
                setHasAlert(false);
                toast.success('Rent drop alert removed');
            } else {
                await supabase.from('rent_drop_alerts').insert({ user_id: profile.id, property_id: id });
                setHasAlert(true);
                toast.success('Alert set! We will notify you if rent drops. 🔔');
            }
        } catch (error) {
            toast.error('Failed to update alert preference');
        } finally {
            setIsAlerting(false);
        }
    };

    const toggleLike = async () => {
        if (!profile) {
            toast.error('Please login to save favorites');
            return;
        }

        setIsLiking(true);
        try {
            if (isLiked) {
                await supabase.from('favorites').delete().eq('user_id', profile.id).eq('property_id', id);
                setIsLiked(false);
                toast.success('Removed from favorites');
            } else {
                await supabase.from('favorites').insert({ user_id: profile.id, property_id: id });
                setIsLiked(true);
                toast.success('Added to favorites! ❤️');
            }
        } catch (error) {
            toast.error('Failed to update favorites');
        } finally {
            setIsLiking(false);
        }
    };

    const handleWhatsApp = () => {
        const phone = property.profiles?.phone || '911234567890';
        const text = encodeURIComponent(`Hi, I'm interested in your property in ${property.city}: ${property.title}. Is it still available?`);
        window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    };

    const handleChat = async () => {
        if (!profile) {
            toast.error('Please login to chat');
            return;
        }

        if (profile.id === property.owner_id) {
            toast.error("You cannot chat with yourself");
            return;
        }

        const { error } = await supabase.from('messages').insert({
            sender_id: profile.id,
            receiver_id: property.owner_id,
            property_id: property.id,
            content: `Hi, I'm interested in your property: ${property.title}.`,
            is_read: false
        });

        if (!error) {
            // Notify the owner
            await notificationService.createNotification(
                property.owner_id,
                'new_match', // Using 'new_match' as 'inquiry' isn't defined yet, or add 'system'
                `New Inquiry: ${property.title}`,
                `${profile.full_name} is interested in your property.`
            );

            toast.success('Message sent! Redirecting to inbox...');
            setTimeout(() => navigate('/inbox'), 1500);
        } else {
            toast.error('Failed to start chat');
        }
    };

    if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
    if (!property) return <div className="h-screen flex items-center justify-center text-slate-500">Property not found.</div>;

    return (
        <div className="bg-slate-50 font-sans min-h-full">

            <div className="container mx-auto px-4 md:px-8 pt-6 md:pt-10">
                {/* Desktop Header */}
                <div className="hidden md:flex justify-between items-end mb-8">
                    <div>
                        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-primary mb-4 transition-colors font-semibold">
                            <ArrowLeft className="w-4 h-4" /> Back to Search
                        </button>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-4xl font-black text-slate-900">{property.title}</h1>
                            {property.profiles?.is_verified && (
                                <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100 flex items-center gap-1 px-3 py-1">
                                    <ShieldCheck className="w-3 h-3" /> Verified
                                </Badge>
                            )}
                        </div>

                        <p className="flex items-center gap-2 text-slate-500 font-medium">
                            <MapPin className="w-5 h-5 text-primary" />
                            {property.address}
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <Button variant="outline" size="icon" className="rounded-full"><Share2 className="w-5 h-5" /></Button>
                        <Button
                            variant={isLiked ? "danger" : "outline"}
                            size="icon"
                            className="rounded-full transition-all"
                            onClick={toggleLike}
                            disabled={isLiking}
                        >
                            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                        </Button>
                        <Button
                            variant={hasAlert ? "primary" : "outline"}
                            size="icon"
                            className={`rounded-full transition-all ${hasAlert ? 'bg-primary text-white' : 'text-slate-400'}`}
                            onClick={handleAlertToggle}
                            disabled={isAlerting}
                            title="Notify me for rent drop"
                        >
                            <Bell className={`w-5 h-5 ${hasAlert ? 'fill-current' : ''}`} />
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-10">
                        {/* Gallery */}
                        <div className="space-y-4">
                            <div className="rounded-[40px] overflow-hidden shadow-2xl h-[400px] md:h-[600px] relative border border-slate-200 bg-slate-100 group">
                                <img
                                    src={getPublicImageUrl(property.photos[0])}
                                    alt={property.title}
                                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                                />
                                <div className="absolute top-6 left-6 z-10 flex flex-col gap-2">
                                    {property.owner_type === 'individual' && (
                                        <Badge variant="secondary" className="px-5 py-3 shadow-2xl backdrop-blur-xl bg-emerald-500/90 text-white border-none rounded-2xl text-[10px] font-black uppercase tracking-widest w-fit">
                                            Direct Owner
                                        </Badge>
                                    )}
                                    {property.profiles?.is_verified && (
                                        <Badge variant="secondary" className="px-5 py-3 shadow-2xl backdrop-blur-xl bg-blue-500/90 text-white border-none rounded-2xl text-[10px] font-black uppercase tracking-widest w-fit flex items-center gap-2">
                                            <ShieldCheck className="w-3 h-3" /> Verified Listing
                                        </Badge>
                                    )}
                                </div>

                                <div className="absolute bottom-6 right-6">
                                    <Badge variant="slate" className="bg-black/60 text-white px-4 py-2 backdrop-blur-md border-none rounded-xl font-bold text-xs">
                                        {property.photos.length} Photos
                                    </Badge>
                                </div>
                            </div>

                            {property.photos.length > 1 && (
                                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                    {property.photos.map((photo: string, idx: number) => (
                                        <div
                                            key={idx}
                                            className="w-32 h-24 md:w-44 md:h-32 rounded-2xl overflow-hidden shrink-0 border-2 border-transparent hover:border-primary transition-all cursor-pointer shadow-sm"
                                        >
                                            <img src={getPublicImageUrl(photo)} className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Description & Features */}
                        <div className="bg-white rounded-[32px] p-8 md:p-10 shadow-sm border border-slate-100">
                            <h2 className="text-2xl font-bold mb-6 text-slate-800 tracking-tight">Property Overview</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Rent</p>
                                    <p className="text-xl font-black text-primary flex items-center tracking-tight">
                                        <IndianRupee className="w-4 h-4 mr-0.5" /> {property.rent_amount?.toLocaleString()}
                                    </p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Deposit</p>
                                    <p className="text-xl font-black text-slate-700 flex items-center tracking-tight">
                                        <IndianRupee className="w-4 h-4 mr-0.5" /> {property.deposit_amount?.toLocaleString()}
                                    </p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Furnishing</p>
                                    <p className="text-lg font-black text-slate-700 tracking-tight capitalize">{property.furnishing_status?.replace('-', ' ') || 'Unfurnished'}</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Pincode</p>
                                    <p className="text-xl font-black text-slate-700 tracking-tight">{property.pincode || '625020'}</p>
                                </div>
                            </div>

                            <div className="mb-10">
                                <h3 className="text-xl font-bold mb-4 text-slate-800 tracking-tight">Availability & Preference</h3>
                                <div className="flex flex-wrap gap-3">
                                    {property.move_in_tags?.map((tag: string) => (
                                        <div key={tag} className="px-5 py-3 rounded-2xl bg-primary/5 text-primary text-sm font-bold border border-primary/10 flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-primary" />
                                            {tag}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <h3 className="text-xl font-bold mb-4 text-slate-800 tracking-tight">Facilities</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {property.facilities?.map((fac: string) => (
                                    <div key={fac} className="flex items-center gap-3 p-4 rounded-xl border border-slate-50 bg-slate-50/50">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                        <span className="font-semibold text-slate-700">{fac}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar - Contact */}
                    <div className="space-y-6">
                        <div className="sticky top-28 bg-white rounded-[32px] p-8 shadow-xl border border-slate-100">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center relative">
                                    <User className="w-8 h-8 text-primary" />
                                    {property.profiles?.is_verified && (
                                        <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white p-1 rounded-full border-2 border-white" title="Verified Owner">
                                            <ShieldCheck className="w-3 h-3" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                        {property.profiles.full_name}
                                        {property.profiles?.is_verified && <ShieldCheck className="w-4 h-4 text-blue-500" />}
                                    </h4>
                                    <p className="text-sm text-slate-500 font-medium">Verified Property Owner</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Button
                                    onClick={handleChat}
                                    className="w-full py-5 rounded-2xl flex items-center justify-center gap-3 bg-primary hover:bg-primary/90 text-white border-none"
                                    size="lg"
                                >
                                    <MessageSquare className="w-5 h-5" /> Chat In-App
                                </Button>
                                <Button
                                    onClick={handleWhatsApp}
                                    className="w-full py-5 rounded-2xl flex items-center justify-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-white border-none"
                                    size="lg"
                                >
                                    <MessageSquare className="w-5 h-5" /> Chat on WhatsApp
                                </Button>
                                <a href={`tel:${property.profiles.phone}`} className="block">
                                    <Button variant="outline" className="w-full py-5 rounded-2xl flex items-center justify-center gap-3" size="lg">
                                        <Phone className="w-5 h-5" /> Call Owner
                                    </Button>
                                </a>
                            </div>

                            <div className="mt-8 pt-8 border-t border-slate-100 space-y-4">
                                <p className="text-xs text-slate-400 text-center font-medium leading-relaxed">
                                    By contacting the owner, you agree to Vadagai Veedu's <span className="text-primary hover:underline cursor-pointer">Terms & Conditions</span>.
                                </p>

                                <button
                                    onClick={() => setIsReportOpen(true)}
                                    className="w-full text-xs text-slate-300 hover:text-red-500 font-medium flex items-center justify-center gap-2 transition-colors"
                                >
                                    <AlertTriangle className="w-3 h-3" /> Report this listing
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {property && (
                <ReportModal
                    isOpen={isReportOpen}
                    onClose={() => setIsReportOpen(false)}
                    propertyId={property.id}
                    userId={profile?.id}
                />
            )}
        </div>
    );
};

export default PropertyDetail;
