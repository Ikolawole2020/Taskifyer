'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const faqs = [
  {
    category: 'Getting Started',
    items: [
      {
        q: 'How do I create an account?',
        a: 'Click "Get Started" on the homepage or go to /register. Choose whether you\'re a Customer (looking for services) or Provider (offering services). Verify your email to activate your account.',
      },
      {
        q: 'What is Taskifyer?',
        a: 'Taskifyer is a marketplace connecting customers with verified service providers for home services, repairs, cleaning, tutoring, and more. Book, chat, and pay securely in one place.',
      },
      {
        q: 'How do I verify my email?',
        a: 'After registering, check your inbox for a 6-digit verification code. Enter it on the verification page. If you didn\'t receive it, click "Resend code" or check your spam folder.',
      },
    ],
  },
  {
    category: 'Booking & Payments',
    items: [
      {
        q: 'How do I book a service?',
        a: 'Browse services on the Explore page, select one, choose a date/time, enter your address, and confirm. You\'ll be guided to pay via bank transfer. Chat unlocks once payment is confirmed.',
      },
      {
        q: 'When am I charged?',
        a: 'You initiate a bank transfer after booking. The provider only gets paid after you confirm the job is complete. Your money is held securely until then.',
      },
      {
        q: 'Can I cancel a booking?',
        a: 'Yes, customers can cancel before the provider accepts, or if the job hasn\'t started. Go to Bookings, open the booking, and click "Cancel Booking". Refunds are processed per our policy.',
      },
      {
        q: 'What payment methods are accepted?',
        a: 'Currently, bank transfer (manual verification). You\'ll receive platform bank details and a unique reference after booking. Admin verifies the payment within a few hours.',
      },
      {
        q: 'How does the chat work?',
        a: 'Chat is always open once a booking exists — no payment gating. Use it to coordinate timing, share details, or ask questions. All messages stay on-platform for safety.',
      },
    ],
  },
  {
    category: 'For Providers',
    items: [
      {
        q: 'How do I become a provider?',
        a: 'Register as a Provider, then complete your profile: add bio, experience, city, and bank details for payouts. Submit verification documents (ID, certifications). Admin reviews within 24-48 hours.',
      },
      {
        q: 'How do I get paid?',
        a: 'After completing a job, the customer confirms completion. Payout is initiated to your registered bank account. Processing takes 1-3 business days.',
      },
      {
        q: 'Can I set my own prices?',
        a: 'Yes. When creating a service, you set the price and duration. You can also offer multiple services at different price points.',
      },
      {
        q: 'What are the provider requirements?',
        a: 'You must be 18+, have valid ID, and demonstrate relevant skills/experience. Some categories (electrical, plumbing) may require certifications.',
      },
    ],
  },
  {
    category: 'Safety & Trust',
    items: [
      {
        q: 'Is it safe to pay on Taskifyer?',
        a: 'Yes. Payments are held by the platform until you confirm the job is done. Never pay a provider directly outside the platform — we cannot protect off-platform transactions.',
      },
      {
        q: 'What if a provider doesn\'t show up?',
        a: 'Open a dispute from the booking page. Our support team will investigate. If the provider is at fault, you\'ll get a full refund.',
      },
      {
        q: 'How are providers verified?',
        a: 'Providers submit government ID, proof of address, and relevant certifications. Our team manually reviews each application. Verified providers show a green badge.',
      },
      {
        q: 'What is the caution banner in chat?',
        a: 'The ⚠️ banner reminds you to keep all payments and communication on Taskifyer. Off-platform deals void your protection and are against our Terms.',
      },
    ],
  },
  {
    category: 'Account & Support',
    items: [
      {
        q: 'How do I reset my password?',
        a: 'On the login page, click "Forgot password". Enter your email to receive a reset link. The link expires in 1 hour.',
      },
      {
        q: 'How do I update my profile?',
        a: 'Go to Profile from the navbar. You can update your name, phone, profile picture, and (for providers) bio, experience, and availability.',
      },
      {
        q: 'How do I contact support?',
        a: 'Use the in-app chat on any booking, or email support@taskifyer.com. For urgent issues, open a dispute from the booking page.',
      },
      {
        q: 'Can I delete my account?',
        a: 'Yes, go to Profile → Account Settings → Delete Account. This is irreversible. Active bookings must be resolved first.',
      },
    ],
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="min-h-screen bg-[#071033] text-white">
      <Navbar />
      <main className="pt-24 pb-16 px-4 max-w-4xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Frequently Asked Questions</h1>
          <p className="text-slate-400 text-lg">Everything you need to know about Taskifyer</p>
        </div>

        <div className="space-y-6">
          {faqs.map((cat, catIdx) => (
            <div key={cat.category} className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-orange-500 mb-4 flex items-center gap-2">
                <span className="text-2xl">📋</span> {cat.category}
              </h2>
              <div className="space-y-3">
                {cat.items.map((faq, itemIdx) => {
                  const idx = `${catIdx}-${itemIdx}`;
                  const isOpen = openIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="bg-slate-800/50 border border-white/5 rounded-xl overflow-hidden transition-all"
                    >
                      <button
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between text-left"
                      >
                        <span className="text-white font-medium pr-4">{faq.q}</span>
                        <span className="text-slate-400 transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                          ▼
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 border-t border-white/5 animate-slide-down">
                          <p className="text-slate-300 leading-relaxed">{faq.a}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center text-slate-500">
          <p>Still have questions? <Link href="/bookings" className="text-blue-400 hover:underline">Contact support</Link> or check your bookings for in-app chat.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}