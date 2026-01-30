import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface FilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    filters: {
        type: string;
        furnishing: string;
        minRent: number;
        maxRent: number;
    };
    onFilterChange: (filters: any) => void;
    onApply: () => void;
}

const FilterModal = ({ isOpen, onClose, filters, onFilterChange, onApply }: FilterModalProps) => {
    if (!isOpen) return null;

    const houseTypes = ['All', 'Room', '1BHK', '2BHK', '3BHK', 'Villa', 'Office'];
    const furnishingTypes = ['All', 'Unfurnished', 'Semi-furnished', 'Fully-furnished'];

    const handleReset = () => {
        onFilterChange({
            type: 'All',
            furnishing: 'All',
            minRent: 0,
            maxRent: 100000
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden border border-white/20"
            >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900">Refine Search</h3>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Adjust filters to find your perfect home</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-2xl transition-all shadow-sm bg-white">
                        <X className="w-6 h-6 text-slate-400" />
                    </button>
                </div>

                <div className="p-8 space-y-10 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {/* House Type */}
                    <div className="space-y-4">
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest leading-none">House Type</label>
                        <div className="flex flex-wrap gap-2">
                            {houseTypes.map((type) => (
                                <button
                                    key={type}
                                    onClick={() => onFilterChange({ ...filters, type })}
                                    className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${filters.type === type ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-105' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-transparent hover:border-slate-200'}`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Furnishing */}
                    <div className="space-y-4">
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest leading-none">Furnishing Status</label>
                        <div className="flex flex-wrap gap-2">
                            {furnishingTypes.map((f) => (
                                <button
                                    key={f}
                                    onClick={() => onFilterChange({ ...filters, furnishing: f })}
                                    className={`px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${filters.furnishing === f ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-105' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-transparent hover:border-slate-200'}`}
                                >
                                    {f.split('-')[0]}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Rent Range */}
                    <div className="space-y-6">
                        <div className="flex justify-between items-end">
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest leading-none">Monthly Budget (Max)</label>
                            <span className="text-primary font-black text-lg bg-primary/5 px-4 py-1 rounded-xl border border-primary/10">₹{filters.maxRent.toLocaleString()}</span>
                        </div>
                        <div className="relative pt-2">
                            <input
                                type="range"
                                min="0"
                                max="100000"
                                step="1000"
                                value={filters.maxRent}
                                onChange={(e) => onFilterChange({ ...filters, maxRent: parseInt(e.target.value) })}
                                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary"
                            />
                            <div className="flex justify-between mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                <span>₹0</span>
                                <span>₹1,00,000+</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                    <Button
                        variant="outline"
                        className="flex-1 rounded-2xl h-16 font-black uppercase text-xs tracking-widest border-slate-200 hover:bg-white transition-all shadow-sm"
                        onClick={handleReset}
                    >
                        Reset All
                    </Button>
                    <Button
                        className="flex-[2] rounded-2xl h-16 font-black uppercase text-xs tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
                        onClick={onApply}
                    >
                        Apply Filters
                    </Button>
                </div>
            </motion.div>
        </div>
    );
};

export default FilterModal;
