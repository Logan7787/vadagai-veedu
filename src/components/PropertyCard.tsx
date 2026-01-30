import { Heart, MapPin, IndianRupee, MessageCircle, GitCompare } from 'lucide-react';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { motion } from 'framer-motion';
import type { Property } from '../types/database';
import { Link } from 'react-router-dom';
import { getPublicImageUrl } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

interface PropertyCardProps {
    property: Partial<Property>;
    isFeatured?: boolean;
}

const PropertyCard = ({ property, isFeatured }: PropertyCardProps) => {
    const { profile } = useAuth();
    const [isLiked, setIsLiked] = useState(false);
    const [isLiking, setIsLiking] = useState(false);

    useEffect(() => {
        if (profile && property.id) {
            checkIfLiked();
        }
    }, [profile, property.id]);

    const checkIfLiked = async () => {
        const { data, error } = await supabase
            .from('favorites')
            .select('id')
            .eq('user_id', profile?.id)
            .eq('property_id', property.id)
            .maybeSingle();

        if (data && !error) setIsLiked(true);
    };

    const toggleLike = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!profile) {
            toast.error('Please login to save favorites');
            return;
        }

        setIsLiking(true);
        try {
            if (isLiked) {
                await supabase
                    .from('favorites')
                    .delete()
                    .eq('user_id', profile.id)
                    .eq('property_id', property.id);
                setIsLiked(false);
                toast.success('Removed from favorites');
            } else {
                await supabase
                    .from('favorites')
                    .insert({ user_id: profile.id, property_id: property.id });
                setIsLiked(true);
                toast.success('Added to favorites! ❤️');
            }
        } catch (error) {
            toast.error('Failed to update favorites');
        } finally {
            setIsLiking(false);
        }
    };

    const handleWhatsApp = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const phone = (property as any).profiles?.phone || '911234567890';
        const text = encodeURIComponent(`Hi, I'm interested in your property: ${property.title}. Is it still available?`);
        window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    };

    const handleVisit = () => {
        const viewed = JSON.parse(localStorage.getItem('recently_viewed') || '[]');
        if (!viewed.includes(property.id)) {
            const updated = [property.id, ...viewed].slice(0, 6);
            localStorage.setItem('recently_viewed', JSON.stringify(updated));
        }
    };

    const handleCompare = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const compareIds = JSON.parse(localStorage.getItem('compare_ids') || '[]');
        if (compareIds.includes(property.id)) {
            const filtered = compareIds.filter((id: string) => id !== property.id);
            localStorage.setItem('compare_ids', JSON.stringify(filtered));
            toast.success('Removed from comparison');
        } else {
            if (compareIds.length >= 3) {
                toast.error('You can compare max 3 properties');
                return;
            }
            const updated = [...compareIds, property.id];
            localStorage.setItem('compare_ids', JSON.stringify(updated));
            toast.success('Added to comparison');
        }
        // Force re-render or notify? For now, just toast.
    };

    return (
        <motion.div
            whileHover={{ y: -8 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full"
        >
            <Card className="group h-full flex flex-col hover:shadow-2xl transition-all duration-500 border-slate-200/60 overflow-hidden bg-white">
                {/* Image Section */}
                <div className="relative h-60 w-full overflow-hidden bg-slate-100">
                    <Link to={`/property/${property.id}`} onClick={handleVisit} className="block w-full h-full">
                        <img
                            src={getPublicImageUrl(property.photos?.[0])}
                            alt={property.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                    </Link>

                    <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                        {isFeatured && (
                            <Badge variant="secondary" className="px-3 py-1 shadow-lg backdrop-blur-md bg-secondary/90 text-white border-none w-fit">
                                Featured
                            </Badge>
                        )}
                        {property.owner_type === 'individual' && (
                            <Badge variant="slate" className="px-3 py-1 shadow-lg backdrop-blur-md bg-emerald-500/90 text-white border-none w-fit text-[10px] font-black uppercase tracking-wider">
                                Direct Owner - No Broker
                            </Badge>
                        )}
                    </div>

                    <div className="absolute top-4 right-4 z-10">
                        <button
                            onClick={toggleLike}
                            disabled={isLiking}
                            className={`p-2.5 rounded-full shadow-md transition-all backdrop-blur ${isLiked ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-400 hover:text-red-500'}`}
                        >
                            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                        </button>
                        <button
                            onClick={handleCompare}
                            className="mt-2 p-2.5 rounded-full shadow-md transition-all backdrop-blur bg-white/90 text-slate-400 hover:text-primary"
                            title="Compare"
                        >
                            <GitCompare className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap gap-2">
                        <Badge variant="slate" className="bg-white/90 backdrop-blur text-slate-800 border-none shadow-sm capitalize text-[10px] font-bold">
                            {property.type}
                        </Badge>
                        {property.move_in_tags?.slice(0, 2).map(tag => (
                            <Badge key={tag} variant="slate" className="bg-white/70 backdrop-blur text-slate-600 border-none shadow-sm capitalize text-[10px] font-medium">
                                {tag}
                            </Badge>
                        ))}
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-6 flex-grow flex flex-col">
                    <Link to={`/property/${property.id}`} onClick={handleVisit} className="block group/title">
                        <h3 className="text-xl font-bold text-slate-800 line-clamp-1 leading-tight group-hover/title:text-primary transition-colors mb-3">
                            {property.title}
                        </h3>
                        <div className="flex items-center text-slate-500 text-sm mb-4 gap-1.5">
                            <MapPin className="w-4 h-4 text-primary/70 shrink-0" />
                            <span className="line-clamp-1">{property.address}</span>
                        </div>
                    </Link>

                    <div className="mt-auto pt-5 border-t border-slate-100 flex justify-between items-center gap-2">
                        <div className="flex flex-col flex-1">
                            <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Rent</span>
                            <div className="flex items-center text-primary font-black text-xl">
                                <IndianRupee className="w-4 h-4 mr-0.5" />
                                {property.rent_amount?.toLocaleString('en-IN')}
                                <span className="text-sm font-normal text-slate-400 ml-1">/mo</span>
                            </div>
                        </div>

                        <button
                            onClick={handleWhatsApp}
                            className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-500 hover:text-white transition-all border border-emerald-100"
                            title="Chat on WhatsApp"
                        >
                            <MessageCircle className="w-5 h-5" />
                        </button>

                        <Link
                            to={`/property/${property.id}`}
                            onClick={handleVisit}
                            className="text-xs font-bold text-primary bg-primary/5 hover:bg-primary hover:text-white px-4 py-3 rounded-xl transition-all border border-primary/10 whitespace-nowrap"
                        >
                            Details
                        </Link>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
};

export default PropertyCard;
