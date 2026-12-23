'use client';

import { forwardRef } from 'react';
import { cn } from './DesignSystem';

const Card = forwardRef(({
  children,
  variant = 'default',
  padding = 'lg',
  hover = false,
  border = true,
  className = '',
  style,
  onClick,
  ...props
}, ref) => {
  const variants = {
    default: `
      bg-[var(--color-surface-secondary)]
      ${border ? 'border border-[var(--color-surface-border)]' : ''}
    `,
    elevated: `
      bg-[var(--color-surface-secondary)]
      border border-[var(--color-surface-border)]
      shadow-xl
    `,
    outlined: `
      bg-transparent
      border-2 border-[var(--color-surface-border)]
    `,
    ghost: `
      bg-transparent
      border border-[var(--color-surface-border)]
    `,
    gradient: `
      bg-gradient-to-br from-[var(--color-brand-primary)]/10 to-[var(--color-brand-secondary)]/10
      border border-[var(--color-brand-primary)]/20
    `,
  };
  
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
    xl: 'p-8',
  };
  
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl transition-all duration-300',
        variants[variant],
        paddings[padding],
        hover && 'hover:border-[var(--color-surface-border-hover)] hover:shadow-lg hover:shadow-[var(--color-brand-primary)]/10 cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
      style={style}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

// Card sub-components
const CardHeader = forwardRef(({ children, className = '', ...props }, ref) => (
  <div ref={ref} className={cn('mb-4', className)} {...props}>
    {children}
  </div>
));
CardHeader.displayName = 'CardHeader';

const CardTitle = forwardRef(({ children, className = '', ...props }, ref) => (
  <h3 ref={ref} className={cn('text-xl font-bold text-[var(--color-text-primary)]', className)} {...props}>
    {children}
  </h3>
));
CardTitle.displayName = 'CardTitle';

const CardDescription = forwardRef(({ children, className = '', ...props }, ref) => (
  <p ref={ref} className={cn('mt-1 text-sm text-[var(--color-text-muted)]', className)} {...props}>
    {children}
  </p>
));
CardDescription.displayName = 'CardDescription';

const CardContent = forwardRef(({ children, className = '', ...props }, ref) => (
  <div ref={ref} className={cn('', className)} {...props}>
    {children}
  </div>
));
CardContent.displayName = 'CardContent';

const CardFooter = forwardRef(({ children, className = '', ...props }, ref) => (
  <div ref={ref} className={cn('mt-4 pt-4 border-t border-[var(--color-surface-border)] flex items-center gap-3', className)} {...props}>
    {children}
  </div>
));
CardFooter.displayName = 'CardFooter';

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Description = CardDescription;
Card.Content = CardContent;
Card.Footer = CardFooter;

export default Card;