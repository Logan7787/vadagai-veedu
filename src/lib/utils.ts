import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function getPublicImageUrl(url: string | undefined): string {
    if (!url) return 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=800';
    if (url.startsWith('http') && !url.includes('supabase.co')) return url;

    // If it's a Supabase storage URL but missing /public/, add it
    if (url.includes('/storage/v1/object/') && !url.includes('/storage/v1/object/public/')) {
        return url.replace('/storage/v1/object/', '/storage/v1/object/public/');
    }

    return url;
}
