import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import PropertyCard from '../../components/PropertyCard';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Property } from '../../types/database';

const Favorites = () => {
    const { profile } = useAuth();
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (profile?.id) {
            fetchFavorites();
        }
    }, [profile]);

    const fetchFavorites = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('favorites')
                .select('properties(*, profiles(full_name, phone))')
                .eq('user_id', profile?.id);

            if (data && !error) {
                setFavorites(data.map((f: any) => f.properties).filter(Boolean));
            }
        } catch (error) {
            console.error('Error fetching favorites:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-slate-50 font-sans p-8 md:p-12">
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
                        My Favorites <Heart className="w-8 h-8 text-red-500 fill-current" />
                    </h1>
                    <p className="text-slate-500 font-medium mt-2">Homes you've shortlisted for later</p>
                </div>
            </div>

            <main className="">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-[400px] bg-slate-200 animate-pulse rounded-3xl" />
                        ))}
                    </div>
                ) : favorites.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6">
                            <Heart className="w-12 h-12 text-red-200" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">No favorites yet</h2>
                        <p className="text-slate-500 max-w-xs mb-8">Click the heart icon on any property to save it for later.</p>
                        <button
                            onClick={() => navigate('/')}
                            className="px-8 py-3 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20"
                        >
                            Browse Properties
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {favorites.map((prop) => (
                            <PropertyCard key={prop.id} property={prop} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Favorites;
