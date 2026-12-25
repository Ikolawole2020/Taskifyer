'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { cn, useTheme, getInitials } from './ui/DesignSystem';
import { RoleBadge } from './ui/Badge';
import API from '@/lib/api';
import { getCurrentUser, logout } from '@/lib/auth';
import { Avatar } from './ui/Avatar';
import { Badge } from './ui/Badge';

export default function NavbarV2() {
  const { mode, toggleTheme, mounted } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const dropdownRef = useRef(null);
  const profileRef = useRef(null);
  
  useEffect(() => {
    const fetchUserAndNotifications = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        
        if (currentUser) {
          const res = await API.get('/notifications/');
          setNotifications(res.data || []);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUserAndNotifications();
    
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [pathname]);
  
  const handleLogout = () => {
    logout();
    setUser(null);
    setMobileMenuOpen(false);
    setShowProfileMenu(false);
    router.push('/login');
  };
  
  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/`, { is_read: true });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (error) {
      console.error('Failed to mark notification as read', error);
    }
  };
  
  const closeMenu = () => {
    setMobileMenuOpen(false);
    setShowNotifications(false);
    setShowProfileMenu(false);
  };
  
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  
  if (!mounted) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-[var(--color-surface-primary)]/80 backdrop-blur-xl border-b border-[var(--color-surface-border)]">
        <div className="max-w-7xl mx-auto px-4 h-full" />
      </nav>
    );
  }
  
  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
        scrolled
          ? 'bg-[var(--color-surface-primary)]/90 backdrop-blur-xl border-b border-[var(--color-surface-border)] shadow-xl shadow-black/20'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" onClick={closeMenu} className="flex items-center gap-2 text-xl font-bold text-[var(--color-text-primary)] shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--color-brand-primary)] to-[var(--color-brand-secondary)] flex items-center justify-center">
              <span className="text-white font-black text-sm">B</span>
            </div>
            <span>Book<span className="text-[var(--color-brand-primary)]">N</span>fix</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {loading ? (
              <div className="w-24 h-8 bg-[var(--color-surface-tertiary)] rounded-xl animate-pulse" />
            ) : user ? (
              <>
                <Link
                  href="/bookings"
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                    pathname === '/bookings'
                      ? 'bg-[var(--color-brand-primary)]/15 text-[var(--color-brand-primary)]'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)]'
                  )}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Bookings
                </Link>
                
                {/* Notifications */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => { setShowNotifications(!showNotifications); setShowProfileMenu(false); }}
                    className={cn(
                      'relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                      showNotifications
                        ? 'bg-[var(--color-surface-tertiary)] text-[var(--color-text-primary)]'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)]'
                    )}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--color-error)] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-96 bg-[var(--color-surface-secondary)] border border-[var(--color-surface-border)] rounded-2xl shadow-2xl overflow-hidden z-50 backdrop-blur-2xl animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200">
                      <div className="p-4 border-b border-[var(--color-surface-border)] flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">Notifications</h3>
                        {unreadCount > 0 && (
                          <span className="text-[10px] text-[var(--color-text-muted)]">{unreadCount} unread</span>
                        )}
                      </div>
                      
                      <div className="max-h-96 overflow-y-auto divide-y divide-[var(--color-surface-border)]">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">No notifications yet</div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={() => !n.is_read && markAsRead(n.id)}
                              className={cn(
                                'p-4 transition-colors cursor-pointer text-left space-y-1',
                                n.is_read
                                  ? 'bg-[var(--color-surface-primary)]/50 opacity-70'
                                  : 'bg-[var(--color-surface-tertiary)]/50'
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-semibold text-[var(--color-text-primary)] flex-1">{n.title}</span>
                                {!n.is_read && <span className="w-2 h-2 rounded-full bg-[var(--color-brand-primary)] flex-shrink-0 mt-0.5" />}
                              </div>
                              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{n.message}</p>
                              <span className="text-[10px] text-[var(--color-text-muted)] block pt-1">
                                {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                {user.role === 'PROVIDER' && (
                  <>
                    <Link
                      href="/providers/dashboard"
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                        pathname.startsWith('/providers/dashboard')
                          ? 'bg-[var(--color-brand-primary)]/15 text-[var(--color-brand-primary)]'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)]'
                      )}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      Dashboard
                    </Link>
                    <Link
                      href="/providers/services"
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                        pathname.startsWith('/providers/services')
                          ? 'bg-[var(--color-brand-primary)]/15 text-[var(--color-brand-primary)]'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)]'
                      )}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      Services
                    </Link>
                  </>
                )}
                
                <div className="w-px h-6 bg-[var(--color-surface-border)] mx-2" />
                
                {/* Profile Menu */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-[var(--color-surface-tertiary)]"
                  >
                    <Avatar
                      src={user.profile_picture}
                      name={user.username}
                      size="sm"
                    />
                    <span className="hidden sm:block text-[var(--color-text-primary)]">{user.username}</span>
                    <svg className="w-4 h-4 text-[var(--color-text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-[var(--color-surface-secondary)] border border-[var(--color-surface-border)] rounded-2xl shadow-2xl overflow-hidden z-50 backdrop-blur-2xl animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200">
                      <div className="p-4 border-b border-[var(--color-surface-border)]">
                        <div className="flex items-center gap-3">
                          <Avatar src={user.profile_picture} name={user.username} size="md" />
                          <div>
                            <p className="font-semibold text-[var(--color-text-primary)]">{user.username}</p>
                            <p className="text-sm text-[var(--color-text-muted)]">{user.email}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <RoleBadge role={user.role} />
                        </div>
                      </div>
                      
                      <Link
                        href="/profile"
                        onClick={closeMenu}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Profile
                      </Link>
                      
                      {user.role === 'PROVIDER' && (
                        <Link
                          href="/payout-setup"
                          onClick={closeMenu}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Payout Setup
                        </Link>
                      )}
                      
                      <div className="border-t border-[var(--color-surface-border)]" />
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[var(--color-error)] hover:bg-[var(--color-error)]/10 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] transition-all duration-200"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="ml-1 bg-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary-hover)] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-lg shadow-[var(--color-brand-primary)]/25"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
          
          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-xl hover:bg-[var(--color-surface-tertiary)] transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-6 h-6 text-[var(--color-text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[var(--color-surface-primary)]/95 backdrop-blur-xl border-t border-[var(--color-surface-border)] py-4 space-y-1 animate-in slide-in-from-top-2 fade-in duration-200">
            {user ? (
              <>
                <div className="px-4 py-2 text-xs text-[var(--color-text-muted)] border-b border-[var(--color-surface-border)] mb-2">
                  {user.username} • {user.role?.charAt(0) + user.role?.slice(1).toLowerCase()}
                </div>
                
                <Link href="/bookings" onClick={closeMenu} className="flex items-center gap-3 px-4 py-3 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] rounded-xl mx-2 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Bookings
                </Link>
                
                <Link href="/notifications" onClick={closeMenu} className="flex items-center justify-between px-4 py-3 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] rounded-xl mx-2 transition-colors">
                  <span className="flex items-center gap-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    Alerts
                  </span>
                  {unreadCount > 0 && (
                    <span className="bg-[var(--color-brand-primary)] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                
                {user.role === 'PROVIDER' && (
                  <>
                    <Link href="/providers/dashboard" onClick={closeMenu} className="flex items-center gap-3 px-4 py-3 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] rounded-xl mx-2 transition-colors">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      Dashboard
                    </Link>
                    <Link href="/providers/services" onClick={closeMenu} className="flex items-center gap-3 px-4 py-3 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] rounded-xl mx-2 transition-colors">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      Services
                    </Link>
                  </>
                )}
                
                <Link href="/profile" onClick={closeMenu} className="flex items-center gap-3 px-4 py-3 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] rounded-xl mx-2 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Profile
                </Link>
                
                <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-4 py-3 text-[var(--color-error)] hover:bg-[var(--color-error)]/10 rounded-xl mx-2 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={closeMenu} className="block px-4 py-3 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-tertiary)] rounded-xl mx-2 transition-colors">
                  Login
                </Link>
                <Link href="/register" onClick={closeMenu} className="block px-4 py-3 bg-[var(--color-brand-primary)] text-white text-center rounded-xl mx-2 font-medium transition-colors hover:bg-[var(--color-brand-primary-hover)]">
                  Get Started
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}