// Color palette: indigo-violet primary, amber-gold accent, emerald success, rose error

// Utility for merging class names (filters falsy values)
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export const animations = {
  fadeIn: 'animate-fadeIn',
  slideUp: 'animate-slideUp',
  scaleIn: 'animate-scaleIn',
};

export const Colors = {
  // Light mode
  light: {
    background: '#f8f9fa',
    surface: '#ffffff',
    surfaceDark: '#f1f3f5',
    surfaceLight: '#fafafa',
    border: '#dee2e6',
    borderLight: '#e9ecef',
    borderLight2: '#f5f7fa',
    text: '#212529',
    textPrimary: '#1e2130',
    textSecondary: '#6c757d',
    textMuted: '#868e96',
    textLight: '#adb5bd',
    placeholder: '#e9ecef',
    icon: '#495057',
    notification: '#f8f9fa',
  },
  // Dark mode
  dark: {
    background: '#111827',
    surface: '#1a2232',
    surfaceDark: '#161d29',
    surfaceLight: '#232e45',
    border: '#374151',
    borderLight: '#4b5563',
    borderLight2: '#3f4a65',
    text: '#f8f9fa',
    textPrimary: '#f1f5f9',
    textSecondary: '#98a2b3',
    textMuted: '#6b7280',
    textLight: '#9ca3af',
    placeholder: '#374151',
    icon: '#d1d5db',
    notification: '#1e293b',
  },
  // Primary palette - Indigo Violet
  primary: '#8b5cf6',
  primaryDark: '#7c3aed',
  primaryLight: '#a78bfa',
  primaryLighter: '#e9d8fd',
  primaryAlpha10: 'rgba(139, 92, 246, 0.1)',
  primaryAlpha20: 'rgba(139, 92, 246, 0.2)',
  primaryAlpha30: 'rgba(139, 92, 246, 0.3)',
  primaryAlpha15: 'rgba(139, 92, 246, 0.15)',
  
  // Accent palette - Amber Gold
  accent: '#f59e0b',
  accentDark: '#d97706',
  accentLight: '#fbbf24',
  accentAlpha10: 'rgba(245, 158, 11, 0.1)',
  accentAlpha20: 'rgba(245, 158, 11, 0.2)',
  accentAlpha30: 'rgba(245, 158, 11, 0.3)',
  
  // Success palette - Emerald
  emerald: '#10b981',
  emeraldDark: '#059669',
  emeraldLight: '#34d399',
  emeraldAlpha10: 'rgba(16, 185, 129, 0.1)',
  emeraldAlpha20: 'rgba(16, 185, 129, 0.2)',
  
  // Error palette - Rose
  rose: '#ef4444',
  roseDark: '#dc2626',
  roseLight: '#f87171',
  roseAlpha10: 'rgba(239, 68, 68, 0.1)',
  roseAlpha20: 'rgba(239, 68, 68, 0.2)',
  
  // Gradients
  gradientPrimary: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
  gradientAccent: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
  gradientSuccess: 'linear-gradient(135deg, #10b981, #34d399)',
  gradientError: 'linear-gradient(135deg, #ef4444, #f87171)',
};

// Spacing system
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const Radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
};

// Action button styles
export const actionButtonStyles = {
  accept: {
    backgroundColor: '#10b981',
    borderColor: '#059669',
    color: '#ffffff',
  },
  primary: {
    backgroundColor: '#8b5cf6',
    borderColor: '#7c3aed',
    color: '#ffffff',
  },
  danger: {
    backgroundColor: '#ef4444',
    borderColor: '#dc2626',
    color: '#ffffff',
  },
};

// Common styles (plain objects, no React Native StyleSheet needed)
export const commonStyles = {
  container: {
    backgroundColor: Colors.background,
  },
  text: {
    color: Colors.text,
  },
  textSecondary: {
    color: Colors.textSecondary,
  },
  textMuted: {
    color: Colors.textMuted,
  },
  textLight: {
    color: Colors.textLight,
  },
  button: {
    borderRadius: Radius.md,
  },
};

// Helper to get background color based on theme
export const getBackgroundColor = (theme) => theme === 'dark' ? Colors.dark.background : Colors.light.background;

// Helper to get surface color
export const getSurfaceColor = (theme) => theme === 'dark' ? Colors.dark.surface : Colors.light.surface;

// Export theme-aware color functions
export const getColor = (colorName, theme = 'light') => {
  const themeColors = theme === 'dark' ? Colors.dark : Colors.light;
  const colorMap = {
    background: () => getBackgroundColor(theme),
    surface: () => getSurfaceColor(theme),
    text: () => themeColors.text,
    textSecondary: () => themeColors.textSecondary,
    textMuted: () => themeColors.textMuted,
    primary: () => Colors.primary,
    primaryDark: () => Colors.primaryDark,
    primaryLight: () => Colors.primaryLight,
    accent: () => Colors.accent,
    accentDark: () => Colors.accentDark,
    accentLight: () => Colors.accentLight,
    emerald: () => Colors.emerald,
    emeraldDark: () => Colors.emeraldDark,
    emeraldLight: () => Colors.emeraldLight,
    rose: () => Colors.rose,
    roseDark: () => Colors.roseDark,
    roseLight: () => Colors.roseLight,
    border: () => theme === 'dark' ? Colors.dark.border : Colors.light.border,
    borderLight: () => theme === 'dark' ? Colors.dark.borderLight : Colors.light.borderLight,
  };
  return colorMap[colorName] ? colorMap[colorName]() : Colors[colorName] || '#636b5f';
};