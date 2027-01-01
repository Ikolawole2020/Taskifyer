'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-4">
              <img src="/logo.png" alt="Taskifyer logo" className="w-8 h-8 rounded-lg object-cover" />
              Task<span className="text-orange-500">ify</span>er
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Your trusted marketplace for local services. Book verified providers, chat securely, pay with confidence.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/faq" className="text-slate-400 hover:text-white transition">FAQ</Link></li>
              <li><Link href="/about" className="text-slate-400 hover:text-white transition">About Us</Link></li>
              <li><Link href="/terms" className="text-slate-400 hover:text-white transition">Terms of Service</Link></li>
              <li><Link href="/privacy" className="text-slate-400 hover:text-white transition">Privacy Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">For Customers</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/bookings" className="text-slate-400 hover:text-white transition">My Bookings</Link></li>
              <li><Link href="/services" className="text-slate-400 hover:text-white transition">Browse Services</Link></li>
              <li><Link href="/profile" className="text-slate-400 hover:text-white transition">My Profile</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">For Providers</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/providers/dashboard" className="text-slate-400 hover:text-white transition">Provider Dashboard</Link></li>
              <li><Link href="/providers/services" className="text-slate-400 hover:text-white transition">Manage Services</Link></li>
              <li><Link href="/providers/payout-setup" className="text-slate-400 hover:text-white transition">Payout Setup</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} Taskifyer. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">𝕏</a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">📘</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">📷</a>
          </div>
        </div>
      </div>
    </footer>
  );
}