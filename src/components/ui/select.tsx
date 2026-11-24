'use client';

import { cn } from '@/lib/utils';
import { forwardRef, useId, type SelectHTMLAttributes, type ReactNode } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  children: ReactNode;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, id, children, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const generatedId = useId();
    const controlId = id ?? generatedId;
    const errorId = `${controlId}-error`;

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={controlId} className="text-sm font-semibold leading-none">
            {label}
          </label>
        )}
        <select
          id={controlId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? [ariaDescribedBy, errorId].filter(Boolean).join(' ') : ariaDescribedBy}
          className={cn(
            'flex h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-base transition-colors hover:border-foreground/25 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 sm:text-sm',
            error && 'border-destructive focus-visible:ring-destructive',
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p id={errorId} className="text-sm text-destructive">{error}</p>}
      </div>
    );
  }
);
Select.displayName = 'Select';

export { Select };
