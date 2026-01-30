import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import { Home, Shield, Check } from 'lucide-react';

const registerSchema = z.object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
    role: z.enum(['tenant', 'owner']),
    acceptTerms: z.boolean().refine(val => val === true, 'You must accept the terms'),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

const Register = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [selectedRole, setSelectedRole] = useState<'tenant' | 'owner'>('tenant');

    const { register, handleSubmit, formState: { errors }, setValue } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            role: 'tenant',
            acceptTerms: false
        }
    });

    const onSubmit = async (values: RegisterFormValues) => {
        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signUp({
                email: values.email,
                password: values.password,
                options: {
                    data: {
                        full_name: values.fullName,
                        role: values.role,
                    },
                },
            });

            if (error) throw error;

            if (data.user) {
                // Explicitly create profile to ensure immediate access
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert({
                        id: data.user.id,
                        full_name: values.fullName,
                        role: values.role,
                        preferred_language: 'en',
                        last_accepted_terms_at: new Date().toISOString()
                    });

                if (profileError) {
                    console.error('Profile creation error:', profileError);
                }

                toast.success('Registration successful! Please login.');
                navigate('/login');
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const roles = [
        {
            id: 'tenant',
            title: 'I want to Rent',
            description: 'Find a home without broker headache.',
            icon: Home,
            color: 'bg-primary'
        },
        {
            id: 'owner',
            title: 'I want to Host',
            description: 'Get quality tenants fast for your property.',
            icon: Shield,
            color: 'bg-amber-500'
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-xl w-full glass-morphism p-8 md:p-12 rounded-[40px] shadow-2xl border border-white/40"
            >
                <div className="text-center mb-10">
                    <h2 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">{t('common.register', 'Create Account')}</h2>
                    <p className="text-slate-500 font-medium">Join Vadagai Veedu as a Tenant or House Owner</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                    {/* Role Selection */}
                    <div className="grid grid-cols-2 gap-4">
                        {roles.map((role) => (
                            <button
                                key={role.id}
                                type="button"
                                onClick={() => {
                                    setSelectedRole(role.id as any);
                                    setValue('role', role.id as any);
                                }}
                                className={`relative p-5 rounded-3xl border-2 transition-all text-left flex flex-col gap-3 group ${selectedRole === role.id
                                    ? 'border-primary bg-primary/5 shadow-inner'
                                    : 'border-slate-100 bg-white/50 hover:border-slate-200'
                                    }`}
                            >
                                <div className={`p-3 rounded-2xl w-fit transition-transform group-hover:scale-110 ${selectedRole === role.id ? role.color + ' text-white' : 'bg-slate-100 text-slate-400'
                                    }`}>
                                    <role.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className={`font-bold text-sm ${selectedRole === role.id ? 'text-slate-900' : 'text-slate-600'}`}>
                                        {role.title}
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-medium leading-tight">
                                        {role.description}
                                    </p>
                                </div>
                                {selectedRole === role.id && (
                                    <div className="absolute top-4 right-4 bg-primary text-white p-1 rounded-full shadow-lg">
                                        <Check className="w-3 h-3" />
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-1 gap-5">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Full Name</label>
                                <input
                                    {...register('fullName')}
                                    className={`w-full px-6 py-4 rounded-2xl border ${errors.fullName ? 'border-red-500' : 'border-slate-200'} focus:ring-4 focus:ring-primary/10 focus:border-primary bg-white/50 transition-all font-medium`}
                                    placeholder="John Doe"
                                />
                                {errors.fullName && <p className="mt-1 text-xs text-red-500 ml-1">{errors.fullName.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Email Address</label>
                            <input
                                {...register('email')}
                                type="email"
                                className={`w-full px-6 py-4 rounded-2xl border ${errors.email ? 'border-red-500' : 'border-slate-200'} focus:ring-4 focus:ring-primary/10 focus:border-primary bg-white/50 transition-all font-medium`}
                                placeholder="name@example.com"
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-500 ml-1">{errors.email.message}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Password</label>
                                <input
                                    {...register('password')}
                                    type="password"
                                    className={`w-full px-6 py-4 rounded-2xl border ${errors.password ? 'border-red-500' : 'border-slate-200'} focus:ring-4 focus:ring-primary/10 focus:border-primary bg-white/50 transition-all font-medium`}
                                    placeholder="••••••••"
                                />
                                {errors.password && <p className="mt-1 text-xs text-red-500 ml-1">{errors.password.message}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Confirm Password</label>
                                <input
                                    {...register('confirmPassword')}
                                    type="password"
                                    className={`w-full px-6 py-4 rounded-2xl border ${errors.confirmPassword ? 'border-red-500' : 'border-slate-200'} focus:ring-4 focus:ring-primary/10 focus:border-primary bg-white/50 transition-all font-medium`}
                                    placeholder="••••••••"
                                />
                                {errors.confirmPassword && <p className="mt-1 text-xs text-red-500 ml-1">{errors.confirmPassword.message}</p>}
                            </div>
                        </div>
                        <div className="space-y-4 px-1">
                            <div className="flex items-start gap-3">
                                <div className="mt-1">
                                    <input
                                        type="checkbox"
                                        id="acceptTerms"
                                        {...register('acceptTerms')}
                                        className="w-5 h-5 rounded-lg border-slate-200 text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                                    />
                                </div>
                                <label htmlFor="acceptTerms" className="text-xs font-medium text-slate-500 cursor-pointer select-none">
                                    I agree to the <Link to="/terms" className="text-primary font-bold hover:underline">Terms & Conditions</Link> and <Link to="/privacy" className="text-primary font-bold hover:underline">Privacy Policy</Link>.
                                </label>
                            </div>
                            {errors.acceptTerms && <p className="text-[10px] text-red-500 ml-1 font-bold uppercase tracking-widest">{errors.acceptTerms.message}</p>}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-[24px] transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-slate-200 disabled:opacity-50 disabled:scale-100 mt-4 tracking-wide uppercase text-sm"
                    >
                        {loading ? 'Creating Account...' : 'Get Started Now'}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-slate-500 font-medium">
                        Already have an account? <Link to="/login" className="text-primary font-bold hover:underline">Login here</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
