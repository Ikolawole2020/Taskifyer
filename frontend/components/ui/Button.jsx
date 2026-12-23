'use client';

import { forwardRef } from 'react';
import { cn } from './DesignSystem';

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  style,
  type = 'button',
  onClick,
  ...props
}, ref) => {
  const baseStyles = `
    inline-flex items-center justify-center gap-2
    font-semibold transition-all duration-200
    focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    select-none
  `;
  
  const variants = {
    primary: `
      bg-[var(--color-brand-primary)] text-white
      hover:bg-[var(--color-brand-primary-hover)]
      active:bg-[var(--color-brand-primary)]/90
      focus-visible:ring-[var(--color-brand-primary)]
      shadow-lg shadow-[var(--color-brand-primary)]/25
    `,
    secondary: `
      bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)]
      border border-[var(--color-surface-border)]
      hover:bg-[var(--color-surface-hover)]
      hover:border-[var(--color-surface-border-hover)]
      active:bg-[var(--color-surface-tertiary)]
      focus-visible:ring-[var(--color-surface-border-focus)]
    `,
    outline: `
      bg-transparent text-[var(--color-text-primary)]
      border border-[var(--color-surface-border)]
      hover:bg-[var(--color-surface-tertiary)]
      hover:border-[var(--color-surface-border-hover)]
      focus-visible:ring-[var(--color-surface-border-focus)]
    `,
    ghost: `
      bg-transparent text-[var(--color-text-secondary)]
      hover:bg-[var(--color-surface-tertiary)]
      hover:text-[var(--color-text-primary)]
      focus-visible:ring-[var(--color-surface-border-focus)]
    `,
    danger: `
      bg-[var(--color-error)] text-white
      hover:bg-[var(--color-error)]/90
      active:bg-[var(--color-error)]/80
      focus-visible:ring-[var(--color-error)]
      shadow-lg shadow-[var(--color-error)]/25
    `,
    success: `
      bg-[var(--color-success)] text-white
      hover:bg-[var(--color-success)]/90
      active:bg-[var(--color-success)]/80
      focus-visible:ring-[var(--color-success)]
      shadow-lg shadow-[var(--color-success)]/25
    `,
    link: `
      bg-transparent text-[var(--color-text-link)]
      hover:text-[var(--color-text-link-hover)]
      underline-offset-2 hover:underline
      px-0
    `,
  };
  
  const sizes = {
    xs: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    sm: 'px-4 py-2 text-sm rounded-xl gap-2',
    md: 'px-5 py-2.5 text-base rounded-xl gap-2',
    lg: 'px-6 py-3 text-lg rounded-2xl gap-2.5',
    xl: 'px-8 py-4 text-xl rounded-2xl gap-3',
    icon: 'p-2 rounded-xl',
    'icon-sm': 'p-1.5 rounded-lg',
    'icon-lg': 'p-3 rounded-2xl',
  };
  
  const widthStyles = fullWidth ? 'w-full' : '';
  
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        widthStyles,
        className
      )}
      style={style}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {!loading && leftIcon && <span aria-hidden="true">{leftIcon}</span>}
      <span>{children}</span>
      {!loading && rightIcon && <span aria-hidden="true">{rightIcon}</span>}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;