import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import PropertyCard from '../../components/PropertyCard';
import { propertyService } from '../../services/propertyService';
import type { Property } from '../../types/database';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Search, ChevronDown, MapPin, Filter } from 'lucide-react';
import FilterModal from './components/FilterModal';

const TenantHome = () => {
    const { t } = useTranslation();
    const { profile, authLoading } = useAuth() as any;
    const navigate = useNavigate();
    const [featured, setFeatured] = useState<Property[]>([]);
    const [recentlyViewed, setRecentlyViewed] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // Search & Filter State
    const [searchCity, setSearchCity] = useState('');
    const [searchPincode, setSearchPincode] = useState('');
    const [filters, setFilters] = useState({
        type: 'All',
        furnishing: 'All',
        minRent: 0,
        maxRent: 100000,
        sortBy: 'newest' as 'newest' | 'rent_low' | 'rent_high' | 'nearby'
    });
    const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);

    // Auto-redirect Admins and Owners away from Tenant Home
    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role === 'admin') navigate('/admin');
            else if (profile.role === 'owner') navigate('/owner');
        }
    }, [profile, authLoading, navigate]);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await propertyService.searchProperties({
                city: searchCity,
                pincode: searchPincode,
                type: filters.type,
                furnishingStatus: filters.furnishing,
                minRent: filters.minRent,
                maxRent: filters.maxRent,
                sortBy: filters.sortBy,
                lat: userLocation?.lat,
                lng: userLocation?.lng
            });
            setFeatured(data);

            // Load Recently Viewed
            const viewedIds = JSON.parse(localStorage.getItem('recently_viewed') || '[]');
            if (viewedIds.length > 0) {
                const { data: viewedData } = await supabase
                    .from('properties')
                    .select('*, profiles(phone, full_name)')
                    .in('id', viewedIds);
                if (viewedData) {
                    // Sort by original order in viewedIds
                    const sortedViewed = viewedIds
                        .map((id: string) => viewedData.find(p => p.id === id))
                        .filter(Boolean);
                    setRecentlyViewed(sortedViewed);
                }
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [filters.sortBy, userLocation]); // Reload on sort or location change

    const handleNearbySort = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        if (filters.sortBy === 'nearby' && userLocation) {
            loadData();
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setUserLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
                setFilters(prev => ({ ...prev, sortBy: 'nearby' }));
            },
            (error) => {
                console.error("Geolocation error:", error);
                alert("Unable to get your location. Please check your browser settings.");
            }
        );
    };


    return (
        <div className="bg-slate-50 pb-20 md:pb-0 font-sans">

            {/* Hero Section */}
            <header className="relative pt-16 pb-24 md:py-32 overflow-hidden">
                <div className="absolute inset-0 -z-10">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent opacity-70" />
                    <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px]" />
                </div>

                <div className="container mx-auto px-4 md:px-8">
                    <div className="max-w-4xl mx-auto text-center">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full text-primary font-bold text-xs uppercase tracking-widest mb-6 border border-primary/10"
                        >
                            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                            Over 500+ Homes Available
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-5xl md:text-7xl font-black text-slate-900 mb-8 leading-[1.1]"
                        >
                            {t('home.heroTitle')}
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed"
                        >
                            {t('home.heroSubtitle')}
                        </motion.p>

                        {/* Premium Search Box */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white p-3 md:p-4 rounded-[32px] shadow-2xl shadow-primary/10 border border-slate-100 flex flex-col md:flex-row gap-3 max-w-5xl mx-auto"
                        >
                            <div className="flex-[2] flex items-center px-6 gap-3 bg-slate-50 rounded-[24px] border border-slate-100 group focus-within:border-primary/30 transition-all">
                                <Search className="text-slate-400 w-5 h-5 group-focus-within:text-primary transition-colors" />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">Location</p>
                                    <input
                                        type="text"
                                        value={searchCity}
                                        onChange={(e) => setSearchCity(e.target.value)}
                                        placeholder="City or Area"
                                        className="bg-transparent border-none focus:ring-0 text-slate-700 w-full py-2 text-lg font-bold placeholder:text-slate-300"
                                    />
                                </div>
                            </div>
                            <div className="flex-1 flex items-center px-6 gap-3 bg-slate-50 rounded-[24px] border border-slate-100 group focus-within:border-primary/30 transition-all">
                                <MapPin className="text-slate-400 w-5 h-5 group-focus-within:text-primary transition-colors" />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">Pincode</p>
                                    <input
                                        type="text"
                                        value={searchPincode}
                                        onChange={(e) => setSearchPincode(e.target.value)}
                                        placeholder="625020"
                                        className="bg-transparent border-none focus:ring-0 text-slate-700 w-full py-2 text-lg font-bold placeholder:text-slate-300"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    onClick={() => setIsFilterOpen(true)}
                                    variant="outline"
                                    className="rounded-[24px] px-6 py-4 md:py-0 border-slate-200 hover:bg-slate-50 transition-all"
                                >
                                    <Filter className="w-5 h-5 text-slate-600" />
                                    {(filters.type !== 'All' || filters.furnishing !== 'All' || filters.maxRent < 100000) && (
                                        <div className="w-2 h-2 bg-primary rounded-full ml-1" />
                                    )}
                                </Button>
                                <Button
                                    onClick={loadData}
                                    size="lg"
                                    className="rounded-[24px] px-10 py-4 md:py-0 flex-1 font-black shadow-xl shadow-primary/20"
                                >
                                    {t('common.search')}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </header>

            {/* Filter Modal */}
            <FilterModal
                isOpen={isFilterOpen}
                onClose={() => setIsFilterOpen(false)}
                filters={filters}
                onFilterChange={setFilters}
                onApply={() => {
                    setIsFilterOpen(false);
                    loadData();
                }}
            />

            {/* Recently Viewed Section */}
            {recentlyViewed.length > 0 && !searchCity && !searchPincode && (
                <section className="container mx-auto px-4 md:px-8 py-10 bg-slate-100/30">
                    <div className="flex justify-between items-baseline mb-8">
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-1">
                                Recently Viewed
                            </h2>
                            <p className="text-slate-400 text-sm font-medium">Continue where you left off</p>
                        </div>
                    </div>
                    <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide snap-x">
                        {recentlyViewed.map((prop) => (
                            <div key={prop.id} className="min-w-[300px] md:min-w-[350px] snap-start">
                                <PropertyCard property={prop} />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Featured Section */}
            <main className="container mx-auto px-4 md:px-8 py-20">
                <div className="flex flex-col md:flex-row justify-between items-baseline mb-12 gap-4">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
                            {searchCity || searchPincode ? 'Search Results' : t('home.featuredProperties')}
                        </h2>
                        <p className="text-slate-500 font-medium">
                            {featured.length} homes found
                        </p>
                    </div>

                    <div className="relative group self-end md:self-auto">
                        <select
                            value={filters.sortBy}
                            onChange={(e) => {
                                const val = e.target.value as any;
                                if (val === 'nearby') {
                                    handleNearbySort();
                                } else {
                                    setFilters(f => ({ ...f, sortBy: val }));
                                }
                            }}
                            className="appearance-none bg-white border border-slate-200 rounded-2xl px-6 py-3 pr-12 font-bold text-sm text-slate-700 focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all cursor-pointer"
                        >
                            <option value="newest">Newest First</option>
                            <option value="rent_low">Rent: Low to High</option>
                            <option value="rent_high">Rent: High to Low</option>
                            <option value="nearby">Nearby First</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none transition-transform group-hover:translate-y-[-40%]" />
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-[400px] w-full bg-slate-200 animate-pulse rounded-3xl" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                        {featured.map((prop) => (
                            <PropertyCard key={prop.id} property={prop} isFeatured />
                        ))}
                    </div>
                )}
            </main>

        </div>
    );
};

export default TenantHome;
