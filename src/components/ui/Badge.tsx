import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'outline' | 'slate';
}

const Badge = ({ className, variant = 'primary', ...props }: BadgeProps) => {
    const variants = {
        primary: 'bg-primary/10 text-primary border-primary/20',
        secondary: 'bg-secondary/10 text-secondary border-secondary/20',
        success: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        warning: 'bg-amber-100 text-amber-700 border-amber-200',
        slate: 'bg-slate-100 text-slate-600 border-slate-200',
        outline: 'bg-transparent border-slate-200 text-slate-500',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors',
                variants[variant],
                className
            )}
            {...props}
        />
    );
};

export { Badge };
