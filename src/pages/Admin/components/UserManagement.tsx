import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Button } from '../../../components/ui/Button';
import { Search, Trash2, Ban } from 'lucide-react';
import { toast } from 'react-hot-toast';

const UserManagement = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setUsers(data || []);
        } catch (e) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ role: newRole })
                .eq('id', userId);

            if (error) throw error;
            toast.success('Role updated successfully');
            fetchUsers();
        } catch (e) {
            toast.error('Failed to update role');
        }
    };

    const filteredUsers = users.filter(u =>
        u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.phone?.includes(searchTerm)
    );

    return (
        <section className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search users by name or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-[20px] shadow-sm focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all font-medium"
                    />
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="rounded-xl">Export CSV</Button>
                    <Button variant="primary" className="rounded-xl">Add Moderator</Button>
                </div>
            </div>

            <div className="bg-white rounded-[32px] overflow-hidden shadow-xl border border-slate-100">
                {loading ? (
                    <div className="p-20 text-center animate-pulse text-slate-400 font-bold uppercase tracking-widest text-sm">Loading users...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">User Details</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Role</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Joined On</th>
                                    <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-primary/5 text-primary rounded-xl flex items-center justify-center font-black">
                                                    {user.full_name?.[0] || 'U'}
                                                </div>
                                                <div>
                                                    <p className="font-extrabold text-slate-800 leading-none mb-1">{user.full_name || 'Anonymous'}</p>
                                                    <p className="text-xs text-slate-400 font-bold">{user.phone || 'No Phone'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <select
                                                value={user.role}
                                                onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                                className={`text-xs font-black uppercase tracking-tight px-3 py-1.5 rounded-lg border-none focus:ring-2 focus:ring-primary h-auto transition-all ${user.role === 'admin' ? 'bg-indigo-50 text-indigo-600' :
                                                    user.role === 'owner' ? 'bg-emerald-50 text-emerald-600' :
                                                        'bg-slate-100 text-slate-500'
                                                    }`}
                                            >
                                                <option value="tenant">Tenant</option>
                                                <option value="owner">Owner</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-xs font-bold text-slate-500 uppercase">{new Date(user.created_at).toLocaleDateString()}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-end gap-2">
                                                <button className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-200 transition-all">
                                                    <Ban className="w-5 h-5" />
                                                </button>
                                                <button className="p-2.5 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm">
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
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

export default UserManagement;
