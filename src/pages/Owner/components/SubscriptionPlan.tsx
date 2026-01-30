import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../lib/supabase';
import { toast } from 'react-hot-toast';

const SubscriptionPlan = () => {
    const { profile } = useAuth();
    const [loading, setLoading] = useState<string | null>(null);

    const plans = [
        {
            id: 'free',
            name: 'Free',
            price: 0,
            features: ['1 Property Listing', 'Limited Chat', 'Basic Support'],
            recommended: false
        },
        {
            id: 'silver',
            name: 'Silver',
            price: 199,
            features: ['5 Property Listings', 'Unlimited Chat', 'Priority Support', 'Verified Badge'],
            recommended: true
        },
        {
            id: 'gold',
            name: 'Gold',
            price: 499,
            features: ['Unlimited Listings', 'Featured Status', 'Dedicated Manager', 'Verified Badge'],
            recommended: false
        }
    ];

    const handleSubscribe = async (planId: string) => {
        if (!profile) return;
        setLoading(planId);
        try {
            // In a real app, this would trigger Razorpay
            // Mocking payment success after 1 second
            await new Promise(resolve => setTimeout(resolve, 1000));

            const { error } = await supabase
                .from('profiles')
                .update({ subscription_plan: planId })
                .eq('id', profile.id);

            if (error) throw error;

            toast.success(`Successfully subscribed to ${planId.toUpperCase()} plan!`);
        } catch (error) {
            console.error(error);
            toast.error('Subscription failed');
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-black text-slate-900 mb-2">Upgrade Your Plan</h2>
                <p className="text-slate-500 font-medium">Choose a plan that fits your needs and scale your rental business.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {plans.map((plan) => (
                    <Card
                        key={plan.id}
                        className={`p-8 relative flex flex-col ${plan.recommended ? 'border-primary shadow-2xl shadow-primary/10 ring-4 ring-primary/5' : ''}`}
                    >
                        {plan.recommended && (
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-xs font-black uppercase tracking-widest px-4 py-1 rounded-full">
                                Recommended
                            </div>
                        )}

                        <div className="mb-8">
                            <h3 className="text-lg font-bold text-slate-900 uppercase tracking-widest mb-2">{plan.name}</h3>
                            <div className="flex items-baseline">
                                <span className="text-4xl font-black text-slate-900">₹{plan.price}</span>
                                <span className="text-slate-500 font-medium ml-1">/month</span>
                            </div>
                        </div>

                        <div className="flex-1 space-y-4 mb-8">
                            {plan.features.map((feature, idx) => (
                                <div key={idx} className="flex items-center gap-3">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${plan.recommended ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-500'}`}>
                                        <Check className="w-3 h-3" />
                                    </div>
                                    <span className="text-sm font-medium text-slate-600">{feature}</span>
                                </div>
                            ))}
                        </div>

                        <Button
                            onClick={() => handleSubscribe(plan.id)}
                            disabled={loading === plan.id}
                            className={`w-full py-6 rounded-2xl font-bold ${plan.recommended ? 'bg-primary hover:bg-primary/90' : 'bg-slate-900 hover:bg-slate-800'}`}
                        >
                            {loading === plan.id ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Choose Plan'}
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default SubscriptionPlan;
