import React from 'react';

const Badge = ({ text, variant = 'default', size = 'md', className, ...props }) => {
  const variants = {
    default: {
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      borderColor: 'rgba(139, 92, 246, 0.25)',
      color: '#8b5cf6',
    },
    primary: {
      backgroundColor: '#8b5cf6',
      borderColor: '#7c3aed',
      color: '#ffffff',
    },
    accent: {
      backgroundColor: '#f59e0b',
      borderColor: '#d97706',
      color: '#1e293b',
    },
    success: {
      backgroundColor: '#10b981',
      borderColor: '#059669',
      color: '#ffffff',
    },
    error: {
      backgroundColor: '#ef4444',
      borderColor: '#dc2626',
      color: '#ffffff',
    },
    outline: {
      backgroundColor: 'transparent',
      borderColor: '#8b5cf6',
      color: '#8b5cf6',
    },
  };

  const variantStyles = variants[variant] || variants.default;
  const fontSizes = { sm: 10, md: 11, lg: 12 };
  const padding = { sm: 6, md: 8, lg: 10 };

  return (
    <span
      className={className}
      style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 24,
          paddingLeft: padding[size] || padding.md,
          paddingRight: padding[size] || padding.md,
          paddingTop: 4,
          paddingBottom: 4,
          borderRadius: 999,
          fontSize: fontSizes[size] || fontSizes.md,
          fontWeight: 600,
          borderWidth: 1,
          borderStyle: 'solid',
          ...variantStyles,
        }}
      {...props}
    >
      {text}
    </span>
  );
};

Badge.defaultProps = {
  variant: 'default',
  size: 'md',
};

export default Badge;
export { Badge };

// Sub-component exports
export const StatusBadge = (props) => <Badge variant="error" {...props} />;
export const VerifiedBadge = (props) => <Badge variant="success" {...props} />;
export const RoleBadge = (props) => <Badge variant="primary" {...props} />;