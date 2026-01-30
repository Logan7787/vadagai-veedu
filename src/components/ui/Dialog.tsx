import React from 'react';


interface DialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: React.ReactNode;
}

export const Dialog = ({ open, onOpenChange, children }: DialogProps) => {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
                onClick={() => onOpenChange(false)}
            />
            <div className="relative z-50 w-full max-w-lg transition-all">
                {children}
            </div>
        </div>
    );
};

export const DialogContent = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-white rounded-[32px] shadow-2xl overflow-hidden border border-slate-100 p-6 md:p-8 ${className}`}>
        {children}
    </div>
);

export const DialogHeader = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`mb-6 ${className}`}>
        {children}
    </div>
);

export const DialogTitle = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <h3 className={`text-xl font-black text-slate-900 tracking-tight ${className}`}>
        {children}
    </h3>
);

export const DialogFooter = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-8 ${className}`}>
        {children}
    </div>
);
