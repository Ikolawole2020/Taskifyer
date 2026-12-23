'use client';

import { cn } from './DesignSystem';

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
  ...props
}) {
  const variants = {
    default: `
      bg-[var(--color-surface-tertiary)] text-[var(--color-text-secondary)]
      border border-[var(--color-surface-border)]
    `,
    primary: `
      bg-[var(--color-brand-primary)]/15 text-[var(--color-brand-primary)]
      border border-[var(--color-brand-primary)]/30
    `,
    secondary: `
      bg-[var(--color-brand-secondary)]/15 text-[var(--color-brand-secondary)]
      border border-[var(--color-brand-secondary)]/30
    `,
    success: `
      bg-[var(--color-success-light)] text-[var(--color-success)]
      border border-[var(--color-success)]/30
    `,
    warning: `
      bg-[var(--color-warning-light)] text-[var(--color-warning)]
      border border-[var(--color-warning)]/30
    `,
    error: `
      bg-[var(--color-error-light)] text-[var(--color-error)]
      border border-[var(--color-error)]/30
    `,
    info: `
      bg-[var(--color-info-light)] text-[var(--color-info)]
      border border-[var(--color-info)]/30
    `,
    outline: `
      bg-transparent text-[var(--color-text-secondary)]
      border border-[var(--color-surface-border)]
    `,
  };
  
  const sizes = {
    xs: 'px-2 py-0.5 text-[10px] gap-1',
    sm: 'px-2.5 py-1 text-xs gap-1.5',
    md: 'px-3 py-1 text-xs gap-1.5',
    lg: 'px-4 py-1.5 text-sm gap-2',
  };
  
  return (
    <span
      className={cn(
        'inline-flex items-center font-semibold rounded-full',
        'transition-all duration-200',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            variant === 'success' && 'bg-[var(--color-success)]',
            variant === 'warning' && 'bg-[var(--color-warning)] animate-pulse',
            variant === 'error' && 'bg-[var(--color-error)]',
            variant === 'info' && 'bg-[var(--color-info)]',
            variant === 'primary' && 'bg-[var(--color-brand-primary)]',
            'bg-[var(--color-text-muted)]'
          )}
        />
      )}
      {children}
    </span>
  );
}

export function StatusBadge({ status, size = 'md', showIcon = true, className = '' }) {
  const configs = {
    PENDING: { label: 'Pending', variant: 'warning', icon: '⏳', dot: true },
    ACCEPTED: { label: 'In Progress', variant: 'info', icon: '🔄', dot: false },
    AWAITING_CONFIRMATION: { label: 'Awaiting Confirmation', variant: 'primary', icon: '⏳', dot: true },
    COMPLETED: { label: 'Completed', variant: 'success', icon: '✓', dot: false },
    CANCELLED: { label: 'Cancelled', variant: 'error', icon: '✕', dot: false },
    REJECTED: { label: 'Declined', variant: 'error', icon: '✕', dot: false },
    DISPUTED: { label: 'Disputed', variant: 'warning', icon: '⚠', dot: false },
    PAID: { label: 'Paid (Escrow)', variant: 'success', icon: '🔒', dot: false },
    CONFIRMED: { label: 'Confirmed', variant: 'success', icon: '✓', dot: false },
  };
  
  const config = configs[status] || { label: status, variant: 'default', icon: '•', dot: false };
  
  return (
    <Badge
      variant={config.variant}
      size={size}
      dot={config.dot}
      className={className}
    >
      {showIcon && config.icon && <span aria-hidden="true">{config.icon}</span>}
      <span>{config.label}</span>
    </Badge>
  );
}

export function VerifiedBadge({ className = '', size = 'md' }) {
  return (
    <Badge
      variant="success"
      size={size}
      className={cn('gap-1', className)}
    >
      <span aria-hidden="true">✓</span>
      <span>Verified</span>
    </Badge>
  );
}

export function RoleBadge({ role, className = '' }) {
  const variants = {
    CUSTOMER: 'info',
    PROVIDER: 'primary',
    ADMIN: 'warning',
  };
  
  return (
    <Badge
      variant={variants[role] || 'default'}
      size="sm"
      className={className}
    >
      {role?.charAt(0) + role?.slice(1).toLowerCase()}
    </Badge>
  );
}