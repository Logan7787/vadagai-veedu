import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Badge } from '../../../components/ui/Badge';
import { Trash2, CheckCircle, ExternalLink, User, Home, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ReportsList = () => {
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('reports')
                .select('*, profiles:reporter_id(full_name), properties:property_id(title)')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setReports(data || []);
        } catch (e) {
            toast.error('Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (reportId: string, status: string) => {
        try {
            const { error } = await supabase
                .from('reports')
                .update({ status })
                .eq('id', reportId);

            if (error) throw error;
            toast.success(`Report ${status}`);
            fetchReports();
        } catch (e) {
            toast.error('Operation failed');
        }
    };

    return (
        <section className="space-y-6">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Trust & Safety</h3>
                    <p className="text-sm text-slate-500 font-medium">Handle abuse reports and platform violations.</p>
                </div>
                <Badge variant="warning" className="px-4 py-2 rounded-xl text-xs font-black">
                    {reports.filter(r => r.status === 'pending').length} Actions Required
                </Badge>
            </div>

            <div className="bg-white rounded-[40px] overflow-hidden shadow-2xl border border-slate-100">
                {loading ? (
                    <div className="p-20 text-center animate-pulse text-slate-400 font-black uppercase tracking-widest text-sm">Scanning reports...</div>
                ) : reports.length === 0 ? (
                    <div className="p-20 text-center flex flex-col items-center">
                        <div className="w-20 h-20 bg-emerald-50 text-emerald-400 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2">Zero Toxicity</h3>
                        <p className="text-slate-500 font-medium">Platform is currently clean. No reports found.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Incident</th>
                                    <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Reporter</th>
                                    <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {reports.map((report) => (
                                    <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-10 py-8">
                                            <div className="flex gap-4">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${report.status === 'pending' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
                                                    <AlertTriangle className="w-6 h-6" />
                                                </div>
                                                <div className="max-w-xs">
                                                    <p className="font-extrabold text-slate-800 leading-tight mb-2 uppercase text-xs tracking-widest">{report.reason}</p>
                                                    <p className="text-sm font-medium text-slate-500 line-clamp-2">{report.description}</p>
                                                    {report.property_id && (
                                                        <div className="mt-3 flex items-center gap-2 text-primary hover:underline cursor-pointer group">
                                                            <Home className="w-3 h-3" />
                                                            <span className="text-[10px] font-black uppercase">{report.properties?.title}</span>
                                                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700 text-sm flex items-center gap-2">
                                                    <User className="w-3 h-3 text-slate-400" /> {report.profiles?.full_name || 'Anonymous'}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase mt-1">{new Date(report.created_at).toLocaleString()}</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-center">
                                            <Badge variant={report.status === 'pending' ? 'warning' : 'slate'} className="rounded-lg px-3 py-1 font-black text-[10px] uppercase">
                                                {report.status}
                                            </Badge>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <div className="flex justify-end gap-3">
                                                {report.status === 'pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleAction(report.id, 'resolved')}
                                                            className="p-3 bg-emerald-50 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                                                        >
                                                            <CheckCircle className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleAction(report.id, 'dismissed')}
                                                            className="p-3 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
};

export default ReportsList;
