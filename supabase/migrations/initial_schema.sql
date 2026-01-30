-- Vadagai Veedu Init Schema

-- Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  role TEXT DEFAULT 'tenant' CHECK (role IN ('admin', 'owner', 'tenant')),
  phone TEXT,
  preferred_language TEXT DEFAULT 'en',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Properties Table
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL, -- 1BHK, 2BHK, 3BHK, Room
  rent_amount DECIMAL NOT NULL,
  deposit_amount DECIMAL NOT NULL,
  facilities JSONB DEFAULT '[]',
  address TEXT NOT NULL,
  pincode TEXT,
  city TEXT,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  photos TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'active', 'rented', 'inactive')),
  features JSONB DEFAULT '[]', -- Featured listings tag
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  expiry_date TIMESTAMP WITH TIME ZONE
);

-- Favorites Table
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, property_id)
);

-- Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Subscriptions Table
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id TEXT PRIMARY KEY, -- 'free', 'silver', 'gold', 'pro', 'premium'
  tier TEXT NOT NULL, -- 'owner' or 'tenant'
  price DECIMAL NOT NULL,
  benefits JSONB DEFAULT '[]'
);

-- User Subscriptions
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subscription_id TEXT REFERENCES public.subscriptions(id) NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  expiry_date TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true
);

-- ENABLE RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- POLICIES

-- Profiles: Users can view all, but edit only their own
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles
  FOR SELECT USING (true);
CREATE POLICY "Users can update own profile." ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Properties: Viewable by everyone if approved/active, Owners can manage their own
CREATE POLICY "Approved properties are viewable by everyone." ON public.properties
  FOR SELECT USING (status IN ('approved', 'active', 'rented'));
CREATE POLICY "Owners can manage their own properties." ON public.properties
  FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Admins can manage all properties." ON public.properties
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Favorites: Users can manage their own favorites
CREATE POLICY "Users can manage own favorites." ON public.favorites
  FOR ALL USING (auth.uid() = user_id);

-- Messages: Users can see messages they sent or received
CREATE POLICY "Users can view their own messages." ON public.messages
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages." ON public.messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Subscriptions: Read-only for public
CREATE POLICY "Subscriptions are viewable by everyone." ON public.subscriptions
  FOR SELECT USING (true);

-- User Subscriptions: Users can see their own active plans
CREATE POLICY "Users can see own subscriptions." ON public.user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- FUNCTION to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url', COALESCE(new.raw_user_meta_data->>'role', 'tenant'));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- TRIGGER for new user
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- SEED DATA for Subscriptions
INSERT INTO public.subscriptions (id, tier, price, benefits) VALUES
('owner_free', 'owner', 0, '["1 listing", "Limited chat"]'),
('owner_silver', 'owner', 199, '["5 listings", "Unlimited chat"]'),
('owner_gold', 'owner', 499, '["Unlimited listings", "Featured placement", "Priority support"]'),
('tenant_free', 'tenant', 0, '["View listings", "Limited chat"]'),
('tenant_pro', 'tenant', 49, '["Unlimited chat", "Notify alerts"]'),
('tenant_premium', 'tenant', 99, '["Early access", "Priority chat"]');
