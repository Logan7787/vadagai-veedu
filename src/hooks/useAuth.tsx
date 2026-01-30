import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';
import type { Profile } from '../types/database';

interface AuthContextType {
    user: User | null;
    profile: Profile | null;
    loading: boolean;
    mustAcceptTerms: boolean;
    setMustAcceptTerms: (val: boolean) => void;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: null,
    loading: true,
    mustAcceptTerms: false,
    setMustAcceptTerms: () => { },
    signOut: async () => { },
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [mustAcceptTerms, setMustAcceptTerms] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const syncAuth = async (session: any) => {
            if (!session?.user) {
                if (isMounted) {
                    setUser(null);
                    setProfile(null);
                    setLoading(false);
                    setMustAcceptTerms(false);
                }
                return;
            }

            if (isMounted) setUser(session.user);

            try {
                const { data, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .maybeSingle();

                if (profileError) throw profileError;

                if (isMounted) {
                    setProfile(data || null);

                    // Check for legal compliance
                    if (data) {
                        const { data: settings, error: settingsError } = await supabase
                            .from('site_settings')
                            .select('updated_at')
                            .in('key', ['terms', 'privacy']);

                        if (!settingsError && settings) {
                            const latestLegalUpdate = Math.max(...settings.map(s => new Date(s.updated_at).getTime()));
                            const userAccepted = data.last_accepted_terms_at ? new Date(data.last_accepted_terms_at).getTime() : 0;

                            if (userAccepted < latestLegalUpdate) {
                                setMustAcceptTerms(true);
                            } else {
                                setMustAcceptTerms(false);
                            }
                        }
                    }
                }
            } catch (err: any) {
                console.error('Auth sync error:', err.message);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        // Initial check
        supabase.auth.getSession().then(({ data: { session } }) => {
            syncAuth(session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (_event === 'SIGNED_OUT') {
                if (isMounted) {
                    setUser(null);
                    setProfile(null);
                    setLoading(false);
                    setMustAcceptTerms(false);
                }
            } else {
                syncAuth(session);
            }
        });

        // Fail-safe
        const timer = setTimeout(() => {
            if (isMounted && loading) setLoading(false);
        }, 5000);

        return () => {
            isMounted = false;
            subscription.unsubscribe();
            clearTimeout(timer);
        };
    }, []);

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, profile, loading, mustAcceptTerms, setMustAcceptTerms, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
