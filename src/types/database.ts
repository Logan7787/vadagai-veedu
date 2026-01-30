export type UserRole = 'admin' | 'owner' | 'tenant';

export interface Profile {
    id: string;
    full_name: string | null;
    role: UserRole;
    phone: string | null;
    preferred_language: string;
    avatar_url: string | null;
    created_at: string;
    last_accepted_terms_at: string | null;
    is_verified?: boolean;
    subscription_plan?: 'free' | 'silver' | 'gold';
}

export interface Property {
    id: string;
    owner_id: string;
    title: string;
    type: string;
    rent_amount: number;
    deposit_amount: number;
    facilities: string[];
    address: string;
    pincode: string | null;
    city: string | null;
    location_lat: number | null;
    location_lng: number | null;
    photos: string[];
    status: 'pending' | 'approved' | 'active' | 'rented' | 'inactive';
    furnishing_status: 'unfurnished' | 'semi-furnished' | 'fully-furnished';
    move_in_tags: string[]; // immediate, family, bachelors, pets
    owner_type: 'individual' | 'builder' | 'broker';
    features: string[];
    created_at: string;
    expiry_date: string | null;
}

export interface Message {
    id: string;
    sender_id: string;
    receiver_id: string;
    property_id: string | null;
    content: string;
    is_read: boolean;
    created_at: string;
}
