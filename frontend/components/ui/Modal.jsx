'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from './DesignSystem';
import { animations } from './DesignSystem';
import Button from './Button';

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = 'md',
  showClose = true,
  closeOnOverlay = true,
  closeOnEscape = true,
  className = '',
  footer,
}) {
  const modalRef = useRef(null);
  const previousActiveElement = useRef(null);
  
  useEffect(() => {
    if (open) {
      previousActiveElement.current = document.activeElement;
      document.body.style.overflow = 'hidden';
      modalRef.current?.focus();
      
      const handleKeyDown = (e) => {
        if (e.key === 'Escape' && closeOnEscape) {
          onClose();
        }
        if (e.key === 'Tab') {
          trapFocus(e);
        }
      };
      
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleKeyDown);
        previousActiveElement.current?.focus();
      };
    }
  }, [open, closeOnEscape, onClose]);
  
  const trapFocus = (e) => {
    const focusableElements = modalRef.current?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusableElements?.length) return;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement.focus();
    }
  };
  
  if (!open) return null;
  
  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-4xl',
  };
  
  const modalContent = (
    <div
      className={cn(
        'fixed inset-0 z-[300] flex items-center justify-center p-4',
        'animate-in fade-in duration-200'
      )}
      onClick={closeOnOverlay ? onClose : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
      aria-describedby={description ? 'modal-description' : undefined}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[var(--color-overlay-backdrop)] backdrop-blur-sm"
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className={cn(
          'relative w-full bg-[var(--color-surface-secondary)] border border-[var(--color-surface-border)]',
          'rounded-3xl shadow-2xl overflow-hidden',
          'animate-in zoom-in-95 slide-in-from-bottom-4 duration-200 ease-out',
          sizes[size],
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || showClose) && (
          <div className="flex items-start justify-between p-6 border-b border-[var(--color-surface-border)]">
            <div>
              {title && (
                <h2 id="modal-title" className="text-xl font-bold text-[var(--color-text-primary)]">
                  {title}
                </h2>
              )}
              {description && (
                <p id="modal-description" className="mt-1 text-sm text-[var(--color-text-muted)]">
                  {description}
                </p>
              )}
            </div>
            {showClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] transition-colors"
                aria-label="Close modal"
              >
                ✕
              </button>
            )}
          </div>
        )}
        
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {children}
        </div>
        
        {footer && (
          <div className="px-6 py-4 border-t border-[var(--color-surface-border)] bg-[var(--color-surface-tertiary)]/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
  
  return createPortal(modalContent, document.body);
}

export function AlertDialog({
  open,
  onClose,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  variant = 'danger',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </div>
      }
    />
  );
}

export function Toast({
  message,
  type = 'success',
  onClose,
  duration = 4000,
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);
  
  const icons = {
    success: '✓',
    error: '⚠',
    warning: '⚠',
    info: 'ℹ',
  };
  
  const variants = {
    success: 'bg-[var(--color-success-light)] border-[var(--color-success)]/40 text-[var(--color-success)]',
    error: 'bg-[var(--color-error-light)] border-[var(--color-error)]/40 text-[var(--color-error)]',
    warning: 'bg-[var(--color-warning-light)] border-[var(--color-warning)]/40 text-[var(--color-warning)]',
    info: 'bg-[var(--color-info-light)] border-[var(--color-info)]/40 text-[var(--color-info)]',
  };
  
  return (
    <div
      className={cn(
        'fixed top-24 right-4 z-[600] flex items-center gap-3',
        'px-4 py-3 rounded-xl border backdrop-blur-xl shadow-2xl',
        'animate-in slide-in-from-right-4 fade-in duration-300',
        variants[type]
      )}
      role="alert"
      aria-live="polite"
    >
      <span className="flex-shrink-0">{icons[type]}</span>
      <span className="text-sm font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 p-1 rounded-lg hover:bg-white/10 transition-colors"
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  );
}