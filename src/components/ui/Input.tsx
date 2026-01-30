import React from 'react';
import { cn } from '../../lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">{label}</label>}
                <input
                    ref={ref}
                    className={cn(
                        'w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 backdrop-blur-sm transition-all focus:ring-2 focus:ring-primary focus:border-transparent outline-none disabled:bg-slate-100 disabled:cursor-not-allowed',
                        error ? 'border-red-500 focus:ring-red-500' : 'hover:border-slate-300',
                        className
                    )}
                    {...props}
                />
                {error && <p className="mt-1 text-xs text-red-500 ml-1">{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';

export { Input };
