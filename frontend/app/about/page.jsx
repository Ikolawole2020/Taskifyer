'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#071033] text-white">
      <Navbar />
      <main className="pt-24 pb-16 px-4 max-w-4xl mx-auto">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            About <span className="text-orange-500">Taskifyer</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The trusted marketplace connecting customers with verified local service providers.
            Book, chat, and pay securely — all in one place.
          </p>
        </section>

        {/* Mission Section */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-3xl">🎯</span> Our Mission
          </h2>
          <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-8">
            <p className="text-slate-300 text-lg leading-relaxed mb-4">
              Finding reliable local services shouldn't be a gamble. Taskifyer was built to solve the
              frustration of unreliable providers, unclear pricing, and payment disputes.
            </p>
            <p className="text-slate-300 text-lg leading-relaxed">
              We verify every provider, hold payments securely until the job is done, and keep all
              communication on-platform so you're always protected.
            </p>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-3xl">⚡</span> How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: '🔍',
                title: 'Discover',
                desc: 'Browse verified providers and services in your area. Filter by category, price, and ratings.',
              },
              {
                icon: '📅',
                title: 'Book',
                desc: 'Select a date, time, and address. Pay securely via bank transfer. Chat unlocks instantly.',
              },
              {
                icon: '✅',
                title: 'Complete',
                desc: 'Provider does the job. You confirm completion. Funds release to provider. Leave a review.',
              },
            ].map((step, i) => (
              <div key={i} className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 text-center">
                <div className="text-4xl mb-4">{step.icon}</div>
                <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                <p className="text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Features */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-3xl">🛡️</span> Safety First
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: '✅',
                title: 'Verified Providers',
                desc: 'Every provider submits ID, address proof, and certifications. Manual review by our team.',
              },
              {
                icon: '💰',
                title: 'Secure Payments',
                desc: 'Your money is held by Taskifyer until you confirm the job is complete. No upfront risk.',
              },
              {
                icon: '💬',
                title: 'On-Platform Chat',
                desc: 'All communication stays in the app. We can mediate disputes with full conversation history.',
              },
              {
                icon: '⭐',
                title: 'Ratings & Reviews',
                desc: 'Real reviews from real customers. Providers build reputation; you make informed choices.',
              },
              {
                icon: '⚠️',
                title: 'Off-Platform Warning',
                desc: 'Persistent caution banner reminds you: never pay or chat outside Taskifyer.',
              },
              {
                icon: '📞',
                title: 'Dispute Resolution',
                desc: 'Open a dispute anytime. Our support team investigates and resolves fairly.',
              },
            ].map((feature, i) => (
              <div key={i} className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 flex gap-4">
                <div className="text-3xl flex-shrink-0">{feature.icon}</div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{feature.title}</h3>
                  <p className="text-slate-400 text-sm">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* For Providers */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-3xl">👷</span> For Service Providers
          </h2>
          <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-8">
            <p className="text-slate-300 text-lg leading-relaxed mb-4">
              Taskifyer helps you grow your business without the hassle of chasing payments or marketing.
            </p>
            <ul className="space-y-3 text-slate-300">
              <li className="flex items-center gap-3"><span className="text-orange-500">▸</span> Create service listings with your prices and availability</li>
              <li className="flex items-center gap-3"><span className="text-orange-500">▸</span> Get booked by customers in your area</li>
              <li className="flex items-center gap-3"><span className="text-orange-500">▸</span> Chat with customers before the job</li>
              <li className="flex items-center gap-3"><span className="text-orange-500">▸</span> Get paid fast after job completion (1-3 business days)</li>
              <li className="flex items-center gap-3"><span className="text-orange-500">▸</span> Build your reputation with reviews and ratings</li>
              <li className="flex items-center gap-3"><span className="text-orange-500">▸</span> Verified badge increases trust and bookings</li>
            </ul>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-3xl">📊</span> By the Numbers
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { num: '500+', label: 'Verified Providers' },
              { num: '2,000+', label: 'Jobs Completed' },
              { num: '4.8★', label: 'Average Rating' },
              { num: '24h', label: 'Avg. Response Time' },
            ].map((stat, i) => (
              <div key={i} className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 text-center">
                <div className="text-4xl font-bold text-orange-500 mb-1">{stat.num}</div>
                <div className="text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-slate-400 mb-8 max-w-lg mx-auto">
            Whether you need a service or want to offer one, Taskifyer makes it simple, safe, and reliable.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/register" className="bg-orange-500 hover:bg-orange-400 text-white px-8 py-4 rounded-xl font-bold text-lg transition">
              Create Free Account
            </a>
            <a href="/services" className="bg-slate-800 hover:bg-slate-700 border border-white/10 text-white px-8 py-4 rounded-xl font-bold text-lg transition">
              Browse Services
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}