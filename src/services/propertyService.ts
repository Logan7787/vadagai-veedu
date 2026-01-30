import { supabase } from '../lib/supabase';
import type { Property } from '../types/database';

export const propertyService = {
    async getFeaturedProperties() {
        const { data, error } = await supabase
            .from('properties')
            .select('*')
            .eq('status', 'approved')
            .eq('features->>featured', 'true')
            .limit(6);

        if (error) throw error;
        return data as Property[];
    },

    async searchProperties(filters: {
        city?: string;
        pincode?: string;
        type?: string;
        furnishingStatus?: string;
        minRent?: number;
        maxRent?: number;
        sortBy?: 'newest' | 'rent_low' | 'rent_high' | 'nearby';
        lat?: number;
        lng?: number;
    }) {
        let query = supabase
            .from('properties')
            .select('*, profiles(phone, full_name)')
            .eq('status', 'approved');

        if (filters.city) query = query.ilike('city', `%${filters.city}%`);
        if (filters.pincode) query = query.eq('pincode', filters.pincode);
        if (filters.type && filters.type !== 'All') query = query.eq('type', filters.type);
        if (filters.furnishingStatus && filters.furnishingStatus !== 'All')
            query = query.eq('furnishing_status', filters.furnishingStatus.toLowerCase());

        if (filters.minRent) query = query.gte('rent_amount', filters.minRent);
        if (filters.maxRent) query = query.lte('rent_amount', filters.maxRent);

        // Sorting
        if (filters.sortBy === 'rent_low') {
            query = query.order('rent_amount', { ascending: true });
        } else if (filters.sortBy === 'rent_high') {
            query = query.order('rent_amount', { ascending: false });
        } else if (filters.sortBy === 'nearby' && filters.lat && filters.lng) {
            // For real nearby sorting, we would use a PostGIS function or RPC.
            // As a fallback for this demo/impl, we'll sort by created_at 
            // and we would ideally filter by a bounding box first.
            query = query.order('created_at', { ascending: false });
        } else {
            query = query.order('created_at', { ascending: false });
        }

        const { data, error } = await query;

        if (error) throw error;

        let properties = data as Property[];

        // JS-side sorting for "Nearby" if coordinates are available
        if (filters.sortBy === 'nearby' && filters.lat && filters.lng) {
            properties = properties.sort((a, b) => {
                if (!a.location_lat || !a.location_lng || !b.location_lat || !b.location_lng) return 0;
                const distA = Math.sqrt(Math.pow(a.location_lat - filters.lat!, 2) + Math.pow(a.location_lng - filters.lng!, 2));
                const distB = Math.sqrt(Math.pow(b.location_lat - filters.lat!, 2) + Math.pow(b.location_lng - filters.lng!, 2));
                return distA - distB;
            });
        }

        return properties;
    },

    async getPropertyById(id: string) {
        const { data, error } = await supabase
            .from('properties')
            .select('*, profiles(full_name, phone, avatar_url)')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }
};
