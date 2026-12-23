'use client';

import { forwardRef, useId } from 'react';
import { cn } from './DesignSystem';

const Input = forwardRef(({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  className = '',
  inputClassName = '',
  wrapperClassName = '',
  id: providedId,
  ...props
}, ref) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  
  const hasError = Boolean(error);
  const hasHint = Boolean(hint);
  
  return (
    <div className={cn('w-full', wrapperClassName)}>
      {label && (
        <label
          htmlFor={id}
          className={cn(
            'block text-sm font-medium mb-2',
            hasError ? 'text-[var(--color-error)]' : 'text-[var(--color-text-secondary)]'
          )}
        >
          {label}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--color-text-muted)]">
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full bg-[var(--color-surface-primary)] text-[var(--color-text-primary)]',
            'border rounded-xl transition-all duration-200',
            'placeholder:text-[var(--color-text-muted)]',
            'focus:outline-none focus:ring-2 focus:ring-[var(--color-surface-border-focus)]',
            'disabled:bg-[var(--color-surface-tertiary)] disabled:cursor-not-allowed disabled:opacity-50',
            hasError
              ? 'border-[var(--color-error)] focus:ring-[var(--color-error)]'
              : 'border-[var(--color-surface-border)] hover:border-[var(--color-surface-border-hover)]',
            leftIcon ? 'pl-10' : 'px-4',
            rightIcon ? 'pr-10' : 'px-4',
            'py-3 text-base',
            inputClassName
          )}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : hasHint ? hintId : undefined}
          {...props}
        />
        
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--color-text-muted)]">
            {rightIcon}
          </div>
        )}
        
        {props.type === 'password' && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            aria-label="Toggle password visibility"
          >
            👁
          </button>
        )}
      </div>
      
      {hasError && (
        <p id={errorId} className="mt-2 text-sm text-[var(--color-error)] flex items-center gap-1" role="alert">
          <span>⚠</span>
          {error}
        </p>
      )}
      
      {hasHint && !hasError && (
        <p id={hintId} className="mt-2 text-sm text-[var(--color-text-muted)]">
          {hint}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;