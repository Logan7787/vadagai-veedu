import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface SelectContextType {
    value: string;
    onValueChange: (value: string) => void;
    open: boolean;
    setOpen: (open: boolean) => void;
}

const SelectContext = createContext<SelectContextType | undefined>(undefined);

export const Select = ({ children, onValueChange, value: controlledValue }: { children: React.ReactNode, onValueChange: (val: string) => void, value?: string }) => {
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(controlledValue || '');
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (controlledValue !== undefined) setValue(controlledValue);
    }, [controlledValue]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleValueChange = (val: string) => {
        setValue(val);
        onValueChange(val);
        setOpen(false);
    };

    return (
        <SelectContext.Provider value={{ value, onValueChange: handleValueChange, open, setOpen }}>
            <div ref={ref} className="relative w-full">
                {children}
            </div>
        </SelectContext.Provider>
    );
};

export const SelectTrigger = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => {
    const context = useContext(SelectContext);
    if (!context) throw new Error("SelectTrigger must be used within Select");

    return (
        <button
            type="button"
            onClick={() => context.setOpen(!context.open)}
            className={`w-full flex items-center justify-between px-5 py-4 rounded-xl border-2 bg-slate-50 text-slate-900 font-bold transition-all ${context.open ? 'border-primary bg-white ring-4 ring-primary/5' : 'border-slate-100 hover:border-slate-200'} ${className}`}
        >
            {children}
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${context.open ? 'rotate-180' : ''}`} />
        </button>
    );
};

export const SelectValue = ({ placeholder }: { placeholder: string }) => {
    const context = useContext(SelectContext);
    return (
        <span className={context?.value ? "text-slate-900" : "text-slate-400"}>
            {context?.value || placeholder}
        </span>
    );
};

export const SelectContent = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => {
    const context = useContext(SelectContext);
    if (!context?.open) return null;

    return (
        <div className={`absolute top-full left-0 w-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 p-2 ${className}`}>
            {children}
        </div>
    );
};

export const SelectItem = ({ value, children, className = '' }: { value: string, children: React.ReactNode, className?: string }) => {
    const context = useContext(SelectContext);
    const isSelected = context?.value === value;

    return (
        <button
            type="button"
            onClick={() => context?.onValueChange(value)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${isSelected ? 'bg-primary/5 text-primary' : 'text-slate-600 hover:bg-slate-50'} ${className}`}
        >
            {children}
            {isSelected && <Check className="w-4 h-4 text-primary" />}
        </button>
    );
};
