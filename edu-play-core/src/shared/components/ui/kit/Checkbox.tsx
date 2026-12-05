'use client';

import { Check } from 'lucide-react';
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/shared/lib/utils/cn';

export interface CheckboxProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'className' | 'type' | 'children' | 'size'
  > {
  /** Label content - strings, RichText, or composed nodes. */
  label: ReactNode;
  className?: string;
  /** Error message - makes the box error-toned and wires aria-describedby. */
  error?: string;
}

/**
 * shadcn-styled checkbox. It stays a native `<input type="checkbox">` (form
 * submission, `name`, refs and labels keep working); the box is painted with
 * the shadcn checkbox look and the check mark is an overlaid lucide icon.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className, error, id, required, disabled, ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const describedBy = error ? errorId : rest['aria-describedby'];

    return (
      <div className={className}>
        <div
          className={cn(
            'flex min-h-11 items-start gap-3',
            disabled && 'opacity-60',
          )}
        >
          <span className="relative mt-2.5 inline-flex size-6 shrink-0">
            <input
              ref={ref}
              id={inputId}
              type="checkbox"
              required={required}
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              className={cn(
                'peer focus-ring size-6 shrink-0 appearance-none rounded-md border-2 bg-surface-container-lowest',
                'motion-safe:transition-colors motion-safe:duration-150',
                error ? 'border-error' : 'border-outline-strong',
                'checked:border-primary checked:bg-primary',
                disabled ? 'cursor-not-allowed' : 'cursor-pointer',
              )}
              {...rest}
            />
            <Check
              aria-hidden="true"
              strokeWidth={3}
              className="pointer-events-none absolute inset-0 m-auto size-4 text-on-primary opacity-0 peer-checked:opacity-100"
            />
          </span>
          <label
            htmlFor={inputId}
            className={cn(
              'py-2.5 text-sm leading-relaxed text-on-surface-variant',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            )}
          >
            {label}
          </label>
        </div>
        {error ? (
          <p id={errorId} role="alert" className="mt-1 ml-9 text-sm text-error">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';
