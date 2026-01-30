-- Add last_accepted_terms_at to public.profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS last_accepted_terms_at TIMESTAMP WITH TIME ZONE;

-- Ensure site_settings table exists (in case it wasn't created yet)
CREATE TABLE IF NOT EXISTS public.site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed initial legal timestamps if not present
INSERT INTO public.site_settings (key, value, updated_at)
VALUES 
('terms', '"_Latest Terms updated on 01.02.2026_"', now()),
('privacy', '"_Latest Privacy Policy updated on 01.02.2026_"', now())
ON CONFLICT (key) DO NOTHING;

-- Enable RLS for site_settings
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Site Settings Policy: Publicly readable, only Admins can manage
CREATE POLICY "Site settings are viewable by everyone." ON public.site_settings
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage site settings." ON public.site_settings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
