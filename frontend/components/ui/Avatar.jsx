'use client';

import { cn } from './DesignSystem';
import { getInitials } from './DesignSystem';

export function Avatar({
  src,
  alt,
  name,
  size = 'md',
  shape = 'circle',
  status,
  className = '',
  ...props
}) {
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-24 h-24 text-2xl',
  };
  
  const shapes = {
    circle: 'rounded-full',
    square: 'rounded-xl',
    rounded: 'rounded-2xl',
  };
  
  const statusSizes = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
    '2xl': 'w-5 h-5',
  };
  
  const statusColors = {
    online: 'bg-[var(--color-success)]',
    offline: 'bg-[var(--color-text-muted)]',
    busy: 'bg-[var(--color-warning)]',
    away: 'bg-[var(--color-warning)]',
  };
  
  const initials = name ? getInitials(name) : '?';
  const hasImage = Boolean(src);
  
  return (
    <div className={cn('relative inline-flex shrink-0', className)} {...props}>
      <div
        className={cn(
          'overflow-hidden bg-[var(--color-surface-tertiary)] flex items-center justify-center',
          'border border-[var(--color-surface-border)]',
          sizes[size],
          shapes[shape]
        )}
        style={hasImage ? undefined : { backgroundColor: 'hsl(var(--avatar-hue, 220), 50%, 40%)' }}
      >
        {hasImage ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="font-semibold text-white select-none" style={{ fontSize: '0.6em' }}>
            {initials}
          </span>
        )}
      </div>
      
      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 border-2 border-[var(--color-surface-primary)] rounded-full',
            statusSizes[size],
            statusColors[status] || statusColors.offline
          )}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  );
}

export function AvatarGroup({
  avatars = [],
  max = 5,
  size = 'md',
  className = '',
  ...props
}) {
  const visibleAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;
  
  const overlaps = {
    xs: '-space-x-1',
    sm: '-space-x-1.5',
    md: '-space-x-2',
    lg: '-space-x-2.5',
    xl: '-space-x-3',
    '2xl': '-space-x-4',
  };
  
  return (
    <div className={cn('flex items-center', overlaps[size], className)} {...props}>
      {visibleAvatars.map((avatar, index) => (
        <Avatar
          key={avatar.id || index}
          {...avatar}
          size={size}
          className={cn('ring-2 ring-[var(--color-surface-primary)]', index > 0 && '')}
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'flex items-center justify-center bg-[var(--color-surface-tertiary)] border border-[var(--color-surface-border)]',
            'font-semibold text-[var(--color-text-muted)]',
            sizes[size],
            'rounded-full'
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}