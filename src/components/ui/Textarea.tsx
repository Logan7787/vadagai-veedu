import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className = '', label, error, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    className={`w-full px-5 py-4 rounded-xl border-2 bg-slate-50 text-slate-900 font-bold placeholder:text-slate-400 focus:outline-none focus:border-primary focus:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed ${error ? 'border-red-300 focus:border-red-500' : 'border-slate-100 hover:border-slate-200'} ${className}`}
                    {...props}
                />
                {error && <p className="mt-1 ml-1 text-xs font-bold text-red-500">{error}</p>}
            </div>
        );
    }
);

Textarea.displayName = 'Textarea';
