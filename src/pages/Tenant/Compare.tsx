import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { GitCompare, X, IndianRupee, MapPin, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { getPublicImageUrl } from '../../lib/utils';
import type { Property } from '../../types/database';

const Compare = () => {
    const navigate = useNavigate();
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProperties();
    }, []);

    const fetchProperties = async () => {
        const ids = JSON.parse(localStorage.getItem('compare_ids') || '[]');
        if (ids.length === 0) {
            setLoading(false);
            return;
        }

        const { data, error } = await supabase
            .from('properties')
            .select('*, profiles(full_name, phone)')
            .in('id', ids);

        if (data && !error) {
            setProperties(data);
        }
        setLoading(false);
    };

    const removeFromCompare = (id: string) => {
        const ids = JSON.parse(localStorage.getItem('compare_ids') || '[]');
        const filtered = ids.filter((i: string) => i !== id);
        localStorage.setItem('compare_ids', JSON.stringify(filtered));
        setProperties(properties.filter(p => p.id !== id));
    };

    if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;

    return (
        <div className="bg-slate-50 font-sans p-8 md:p-12">
            <div className="mb-10">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Compare Properties</h1>
                <p className="text-slate-500 font-medium mt-2">Side-by-side analysis</p>
            </div>

            <main className="">
                {properties.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[40px] shadow-sm border border-slate-100">
                        <div className="w-32 h-32 bg-primary/5 rounded-full flex items-center justify-center mb-8 animate-pulse">
                            <GitCompare className="w-16 h-16 text-primary/20" />
                        </div>
                        <h2 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">Comparison list is empty</h2>
                        <p className="text-slate-400 max-w-sm mb-10 font-medium text-lg leading-relaxed">Add up to 3 properties to compare their features and pricing side-by-side.</p>
                        <button
                            onClick={() => navigate('/')}
                            className="px-12 py-4 bg-primary text-white font-black rounded-2xl shadow-2xl shadow-primary/30 hover:scale-105 transition-all text-sm uppercase tracking-widest"
                        >
                            Start Exploring
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto pb-8 -mx-4 px-4 md:mx-0 md:px-0">
                        <div className="min-w-[900px]">
                            <table className="w-full bg-white rounded-[40px] overflow-hidden shadow-2xl shadow-slate-200/60 border-separate border-spacing-0">
                                <thead>
                                    <tr>
                                        <th className="p-10 text-left bg-slate-50/50 w-1/4 border-b border-slate-100">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-primary/10 rounded-xl">
                                                    <GitCompare className="w-5 h-5 text-primary" />
                                                </div>
                                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Property Comparison</span>
                                            </div>
                                        </th>
                                        {properties.map(p => (
                                            <th key={p.id} className="p-10 text-center relative w-1/4 bg-white border-b border-slate-100 group">
                                                <button
                                                    onClick={() => removeFromCompare(p.id)}
                                                    className="absolute top-6 right-6 p-2 bg-red-50 text-red-400 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white shadow-sm"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                                <div className="w-full h-44 rounded-3xl overflow-hidden mb-6 shadow-xl shadow-slate-200/50 border-4 border-slate-50">
                                                    <img src={getPublicImageUrl(p.photos?.[0])} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700" />
                                                </div>
                                                <h3 className="font-black text-slate-900 line-clamp-2 text-lg leading-tight group-hover:text-primary transition-colors">{p.title}</h3>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white">
                                    <tr className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="p-10 font-black text-slate-400 uppercase tracking-tighter text-xs">Monthly Rent</td>
                                        {properties.map(p => (
                                            <td key={p.id} className="p-10 text-center">
                                                <div className="flex items-center justify-center text-primary font-black text-3xl tracking-tighter">
                                                    <IndianRupee className="w-6 h-6 mr-0.5" />
                                                    {p.rent_amount?.toLocaleString()}
                                                </div>
                                                <p className="text-[10px] font-black text-slate-300 uppercase mt-2 tracking-widest">Excluding Utility</p>
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="p-10 font-black text-slate-400 uppercase tracking-tighter text-xs">Security Deposit</td>
                                        {properties.map(p => (
                                            <td key={p.id} className="p-10 text-center font-black text-slate-700 text-xl">
                                                <div className="flex items-center justify-center">
                                                    <IndianRupee className="w-4 h-4 mr-0.5 text-slate-400" />
                                                    {p.deposit_amount?.toLocaleString()}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="p-10 font-black text-slate-400 uppercase tracking-tighter text-xs">Location & Area</td>
                                        {properties.map(p => (
                                            <td key={p.id} className="p-10 text-center">
                                                <div className="inline-flex items-center gap-2 px-6 py-2 bg-slate-50 rounded-full text-slate-600 font-bold text-sm border border-slate-100">
                                                    <MapPin className="w-4 h-4 text-primary/60 shrink-0" />
                                                    {p.city}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="p-10 font-black text-slate-400 uppercase tracking-tighter text-xs">House Configuration</td>
                                        {properties.map(p => (
                                            <td key={p.id} className="p-10 text-center">
                                                <Badge variant="secondary" className="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-slate-900 text-white border-none">
                                                    {p.type} Unit
                                                </Badge>
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="p-10 font-black text-slate-400 uppercase tracking-tighter text-xs">Furnishing Status</td>
                                        {properties.map(p => (
                                            <td key={p.id} className="p-10 text-center text-slate-700 font-bold capitalize text-lg">
                                                {p.furnishing_status?.replace('-', ' ') || 'Unfurnished'}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="p-10 font-black text-slate-400 uppercase tracking-tighter text-xs">Key Amenities</td>
                                        {properties.map(p => (
                                            <td key={p.id} className="p-10 text-center">
                                                <div className="flex flex-wrap gap-2 justify-center">
                                                    {p.facilities?.slice(0, 4).map((f: string) => (
                                                        <div key={f} className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 bg-white px-3 py-2 rounded-xl border border-slate-100 shadow-sm uppercase tracking-wider">
                                                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                                            {f}
                                                        </div>
                                                    ))}
                                                    {(!p.facilities || p.facilities.length === 0) && <span className="text-slate-300 italic text-xs">Standard Amenities</span>}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="bg-slate-50/50">
                                        <td className="p-10"></td>
                                        {properties.map(p => (
                                            <td key={p.id} className="p-10 text-center">
                                                <Button
                                                    onClick={() => navigate(`/property/${p.id}`)}
                                                    className="w-full h-14 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all"
                                                >
                                                    View Details
                                                </Button>
                                            </td>
                                        ))}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Compare;
