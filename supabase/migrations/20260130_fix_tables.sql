-- Create rent_drop_alerts table
CREATE TABLE IF NOT EXISTS public.rent_drop_alerts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, property_id)
);

-- Enable RLS
ALTER TABLE public.rent_drop_alerts ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage their own rent drop alerts." ON public.rent_drop_alerts
    FOR ALL USING (auth.uid() = user_id);

-- Ensure favorites table exists and has RLS (safety check)
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, property_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Drop policy if exists and recreate to be sure
DROP POLICY IF EXISTS "Users can manage own favorites." ON public.favorites;
CREATE POLICY "Users can manage own favorites." ON public.favorites
    FOR ALL USING (auth.uid() = user_id);
