'use client';

/**
 * BookNfix Design System
 * Modern, professional UI components with consistent theming
 */

// ============================================
// DESIGN TOKENS
// ============================================
export const designTokens = {
  colors: {
    // Brand colors
    brand: {
      primary: '#F97316',      // Orange - primary actions
      primaryHover: '#EA580C',
      primaryLight: '#FED7AA',
      secondary: '#3B82F6',    // Blue - secondary actions
      secondaryHover: '#2563EB',
    },
    
    // Semantic colors
    semantic: {
      success: '#10B981',
      successLight: '#D1FAE5',
      warning: '#F59E0B',
      warningLight: '#FEF3C7',
      error: '#EF4444',
      errorLight: '#FEE2E2',
      info: '#3B82F6',
      infoLight: '#DBEAFE',
    },
    
    // Neutral colors (dark mode first)
    neutral: {
      0: '#FFFFFF',
      50: '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A',
      950: '#020617',
    },
    
    // Surface colors
    surface: {
      primary: 'rgba(15, 23, 42, 0.9)',      // Main surface
      secondary: 'rgba(30, 41, 59, 0.8)',    // Cards, modals
      tertiary: 'rgba(51, 65, 85, 0.7)',     // Nested elements
      hover: 'rgba(51, 65, 85, 0.9)',
      border: 'rgba(148, 163, 184, 0.12)',
      borderHover: 'rgba(148, 163, 184, 0.2)',
      borderFocus: '#F97316',
    },
    
    // Text colors
    text: {
      primary: '#F8FAFC',
      secondary: '#CBD5E1',
      muted: '#94A3B8',
      disabled: '#64748B',
      inverse: '#0F172A',
      link: '#F97316',
      linkHover: '#FED7AA',
    },
    
    // Overlay
    overlay: {
      backdrop: 'rgba(2, 6, 23, 0.7)',
      modal: 'rgba(2, 6, 23, 0.9)',
    },
  },
  
  spacing: {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
  },
  
  borderRadius: {
    none: '0',
    sm: '0.375rem',   // 6px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.25rem', // 20px
    '3xl': '1.5rem',  // 24px
    full: '9999px',
  },
  
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    glow: '0 0 20px rgba(249, 115, 22, 0.3)',
    glowBlue: '0 0 20px rgba(59, 130, 246, 0.3)',
  },
  
  typography: {
    fontFamily: {
      sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      mono: '"JetBrains Mono", "Fira Code", monospace',
      display: '"Cal Sans", "Inter", -apple-system, sans-serif',
    },
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem' }],      // 12px
      sm: ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
      base: ['1rem', { lineHeight: '1.5rem' }],     // 16px
      lg: ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
      xl: ['1.25rem', { lineHeight: '1.75rem' }],   // 20px
      '2xl': ['1.5rem', { lineHeight: '2rem' }],    // 24px
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
      '4xl': ['2.25rem', { lineHeight: '2.5rem' }],   // 36px
      '5xl': ['3rem', { lineHeight: '1' }],           // 48px
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
      black: '900',
    },
    letterSpacing: {
      tight: '-0.025em',
      normal: '0',
      wide: '0.025em',
      wider: '0.05em',
    },
  },
  
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
  
  zIndex: {
    dropdown: 100,
    sticky: 200,
    modal: 300,
    popover: 400,
    tooltip: 500,
    toast: 600,
  },
  
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
};

// ============================================
// CSS VARIABLES GENERATOR
// ============================================
export function generateCSSVariables(mode = 'dark') {
  const tokens = designTokens.colors;
  const isDark = mode === 'dark';
  
  return {
    // Brand
    '--color-brand-primary': tokens.brand.primary,
    '--color-brand-primary-hover': tokens.brand.primaryHover,
    '--color-brand-primary-light': tokens.brand.primaryLight,
    '--color-brand-secondary': tokens.brand.secondary,
    '--color-brand-secondary-hover': tokens.brand.secondaryHover,
    
    // Semantic
    '--color-success': tokens.semantic.success,
    '--color-success-light': tokens.semantic.successLight,
    '--color-warning': tokens.semantic.warning,
    '--color-warning-light': tokens.semantic.warningLight,
    '--color-error': tokens.semantic.error,
    '--color-error-light': tokens.semantic.errorLight,
    '--color-info': tokens.semantic.info,
    '--color-info-light': tokens.semantic.infoLight,
    
    // Surfaces
    '--color-surface-primary': tokens.surface.primary,
    '--color-surface-secondary': tokens.surface.secondary,
    '--color-surface-tertiary': tokens.surface.tertiary,
    '--color-surface-hover': tokens.surface.hover,
    '--color-surface-border': tokens.surface.border,
    '--color-surface-border-hover': tokens.surface.borderHover,
    '--color-surface-border-focus': tokens.surface.borderFocus,
    
    // Text
    '--color-text-primary': tokens.text.primary,
    '--color-text-secondary': tokens.text.secondary,
    '--color-text-muted': tokens.text.muted,
    '--color-text-disabled': tokens.text.disabled,
    '--color-text-inverse': tokens.text.inverse,
    '--color-text-link': tokens.text.link,
    '--color-text-link-hover': tokens.text.linkHover,
    
    // Overlay
    '--color-overlay-backdrop': tokens.overlay.backdrop,
    '--color-overlay-modal': tokens.overlay.modal,
  };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

export const getStatusConfig = (status) => {
  const configs = {
    PENDING: { 
      label: 'Pending', 
      color: 'warning', 
      bg: 'warningLight', 
      icon: '⏳',
      dot: 'animate-pulse',
    },
    ACCEPTED: { 
      label: 'In Progress', 
      color: 'info', 
      bg: 'infoLight', 
      icon: '🔄',
      dot: '',
    },
    AWAITING_CONFIRMATION: { 
      label: 'Awaiting Confirmation', 
      color: 'primary', 
      bg: 'primaryLight', 
      icon: '⏳',
      dot: 'animate-pulse',
    },
    COMPLETED: { 
      label: 'Completed', 
      color: 'success', 
      bg: 'successLight', 
      icon: '✓',
      dot: '',
    },
    CANCELLED: { 
      label: 'Cancelled', 
      color: 'error', 
      bg: 'errorLight', 
      icon: '✕',
      dot: '',
    },
    REJECTED: { 
      label: 'Declined', 
      color: 'error', 
      bg: 'errorLight', 
      icon: '✕',
      dot: '',
    },
    DISPUTED: { 
      label: 'Disputed', 
      color: 'warning', 
      bg: 'warningLight', 
      icon: '⚠',
      dot: '',
    },
  };
  return configs[status] || { 
    label: status, 
    color: 'neutral', 
    bg: 'neutral', 
    icon: '•',
    dot: '',
  };
};

export const formatCurrency = (amount, currency = 'NGN') => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return 'TBD';
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    });
  } catch {
    return dateStr;
  }
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

// ============================================
// ANIMATION VARIANTS (for Framer Motion)
// ============================================
export const animations = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 },
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
    transition: { duration: 0.2, ease: 'easeIn' },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: 0.2, ease: 'easeOut' },
  },
  stagger: {
    animate: {
      transition: {
        staggerChildren: 0.05,
      },
    },
  },
  cardHover: {
    whileHover: { 
      y: -4, 
      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
      transition: { duration: 0.2 },
    },
  },
};

// ============================================
// HOOK FOR THEME
// ============================================
import { useEffect, useState } from 'react';

export function useTheme() {
  const [mode, setMode] = useState('dark');
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('bnf-theme');
    if (saved) {
      setMode(saved);
      document.documentElement.classList.toggle('light', saved === 'light');
    } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      setMode('light');
      document.documentElement.classList.add('light');
    }
  }, []);
  
  const toggleTheme = () => {
    const newMode = mode === 'dark' ? 'light' : 'dark';
    setMode(newMode);
    localStorage.setItem('bnf-theme', newMode);
    document.documentElement.classList.toggle('light', newMode === 'light');
  };
  
  if (!mounted) return { mode: 'dark', toggleTheme: () => {}, mounted: false };
  
  return { mode, toggleTheme, mounted };
}

// ============================================
// EXPORTS
// ============================================
export default designTokens;