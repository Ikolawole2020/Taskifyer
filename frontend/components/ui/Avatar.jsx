import React from 'react';

const Avatar = ({ 
  src, 
  name, 
  size = 'md', 
  variant = 'default', 
  className, 
  ...props 
}) => {
  const sizes = {
    sm: 32,
    md: 40,
    lg: 48,
    xl: 64,
  };

  const variants = {
    default: {
      backgroundColor: 'rgba(139, 92, 246, 0.2)',
      borderColor: 'rgba(139, 92, 246, 0.3)',
    },
    primary: {
      backgroundColor: '#8b5cf6',
      border: 'none',
    },
    accent: {
      backgroundColor: '#f59e0b',
      border: 'none',
    },
    emerald: {
      backgroundColor: '#10b981',
      border: 'none',
    },
    rose: {
      backgroundColor: '#ef4444',
      border: 'none',
    },
    neutral: {
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      borderColor: 'rgba(100, 116, 139, 0.3)',
    },
  };

  const variantStyles = variants[variant] || variants.default;
  const sizeValue = sizes[size] || sizes.md;

  return (
    <div
      className={className}
      style={[
        {
          width: sizeValue,
          height: sizeValue,
          borderRadius: 999,
          overflow: 'hidden',
          position: 'relative',
          backgroundColor: variantStyles.backgroundColor,
          border: variantStyles.borderColor ? `2px solid ${variantStyles.borderColor}` : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: sizeValue * 0.4,
          fontWeight: 700,
          color: '#ffffff',
        },
      ]}
      {...props}
    >
      {src ? (
        <img
          src={src}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <Text
          style={{
            width: sizeValue,
            height: sizeValue,
          }}
        >
          {name?.charAt(0) || 'U'}
        </Text>
      )}
    </div>
  );
};

Avatar.defaultProps = {
  size: 'md',
  variant: 'default',
};

export default Avatar;
export { Avatar };

// Sub-component exports
export const AvatarGroup = ({ children, size = 'md', ...props }) => {
  const sizes = {
    sm: 32,
    md: 40,
    lg: 48,
    xl: 64,
  };
  const sizeValue = sizes[size] || sizes.md;

  return (
    <div
      style={[
        {
          width: sizeValue * 1.2,
          height: sizeValue * 1.2,
          borderRadius: 999,
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        },
        props.className,
      ]}
      {...props}
    >
      {children}
    </div>
  );
};