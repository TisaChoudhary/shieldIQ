import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldAlert, 
  ArrowRight, 
  Check, 
  Scale, 
  Zap, 
  BarChart3, 
  Mail, 
  HelpCircle,
  Menu,
  X
} from 'lucide-react';

const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const features = [
    {
      icon: Scale,
      title: "Weight Mismatch Analysis",
      desc: "Automatically compare origin carrier shipping weights against return shipment scan weights."
    },
    {
      icon: ShieldAlert,
      title: "Fraud Risk Scoring",
      desc: "Receive dynamic scores (0-100) mapped to Low, Medium, and High-risk tiers upon return package scans."
    },
    {
      icon: Zap,
      title: "Instant Fraud Alerts",
      desc: "Real-time notifications sent when severe weight discrepancies or swap patterns are identified."
    },
    {
      icon: BarChart3,
      title: "Sellers Analytics",
      desc: "Identify problematic products, monitor return trends, and review regional fraud ratios instantly."
    }
  ];

  const steps = [
    { num: "01", title: "Log the Order", desc: "Upload shipping order weight details directly or via automated shipping channels." },
    { num: "02", title: "Log the Return", desc: "Once the package returns, scan and register the weight on your warehouse receiving dock." },
    { num: "03", title: "Analyze & Score", desc: "ShieldIQ's fraud engine computes weight difference percentage and triggers instant status flags." },
    { num: "04", title: "Action Alerts", desc: "Instantly process refunds for matching weights, or flag empty box and brick swaps for investigation." }
  ];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <span className="text-xl tracking-tight text-slate-900 dark:text-white">ShieldIQ</span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400">Features</a>
            <a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400">How It Works</a>
            <a href="#pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400">Pricing</a>
            <a href="#contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact Us</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium hover:text-indigo-600 dark:hover:text-indigo-400">
              Log In
            </Link>
            <Link to="/signup" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition shadow-sm shadow-indigo-200 dark:shadow-none">
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Icon */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden px-4 pt-2 pb-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">How It Works</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Pricing</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">Contact</a>
            <hr className="border-slate-100 dark:border-slate-800" />
            <div className="flex flex-col gap-3 pt-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2 font-medium hover:text-indigo-600 dark:hover:text-indigo-400">
                Log In
              </Link>
              <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 bg-indigo-600 text-white rounded-lg font-semibold shadow">
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-gradient-to-b from-indigo-50/50 via-transparent to-transparent dark:from-indigo-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full dark:bg-indigo-950/50 dark:text-indigo-300 mb-6">
            <ShieldAlert className="w-3.5 h-3.5" /> E-commerce Return Fraud Prevention
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Stop Return Fraud with <br/>
            <span className="text-indigo-600 dark:text-indigo-400 bg-clip-text">Weight Mismatch Scoring</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-slate-600 dark:text-slate-400">
            ShieldIQ automatically compares shipping weights against return packages to identify empty boxes, counterfeit item swaps, and bracket return abuse before you issue refunds.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-300 dark:shadow-none flex items-center justify-center gap-2 group">
              Start Free Trial <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="#how-it-works" className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 rounded-xl font-bold transition flex items-center justify-center">
              See How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200/50 dark:border-slate-900">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Built for High-Volume E-Commerce</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-base">
            Protect your profit margins against malicious return actors. Monitor all inventory operations from one simple fraud assessment console.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="p-6 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl shadow-sm hover:shadow-md transition">
                <div className="w-12 h-12 flex items-center justify-center bg-indigo-100 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-lg mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-100/50 dark:bg-slate-900/20 border-t border-slate-200/50 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Simple 4-Step Analysis</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400">
              Integrate ShieldIQ effortlessly into your fulfillment center workflow.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, idx) => (
              <div key={idx} className="relative p-6 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl">
                <span className="absolute top-4 right-4 text-4xl font-extrabold text-indigo-100 dark:text-indigo-950">{step.num}</span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 pt-4">{step.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200/50 dark:border-slate-900">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Fair Pricing for Sellers of All Sizes</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Start small with our test tier and upgrade as your warehouse shipment counts grow.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="p-8 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold">Starter Plan</h3>
              <p className="text-xs text-slate-400 mt-1">For small stores starting security checks</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-slate-400 text-sm"> / month</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Up to 50 monthly orders</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Simple weight scoring</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Email alerts</li>
              </ul>
            </div>
            <Link to="/signup" className="mt-8 block text-center py-3 border border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-lg font-bold text-sm">
              Sign Up Free
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="p-8 bg-white border-2 border-indigo-500 dark:bg-slate-900 rounded-xl relative shadow-md flex flex-col justify-between">
            <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase">Most Popular</span>
            <div>
              <h3 className="text-lg font-bold">Growth Pro</h3>
              <p className="text-xs text-slate-400 mt-1">For active Shopify and Amazon brands</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold">$79</span>
                <span className="text-slate-400 text-sm"> / month</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Up to 1,000 monthly orders</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Advanced fraud scoring model</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Multi-seat warehouse logins</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Dashboard Analytics charts</li>
              </ul>
            </div>
            <Link to="/signup" className="mt-8 block text-center py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm shadow">
              Get Started Pro
            </Link>
          </div>

          {/* Enterprise */}
          <div className="p-8 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold">Enterprise</h3>
              <p className="text-xs text-slate-400 mt-1">For scale volume and direct API checks</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold">$249</span>
                <span className="text-slate-400 text-sm"> / month</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Unlimited monthly orders</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Real-time Warehouse API integrations</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Dedicated success manager</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Tailored custom risk tolerances</li>
              </ul>
            </div>
            <a href="#contact" className="mt-8 block text-center py-3 border border-slate-200 dark:border-slate-800 dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg font-bold text-sm">
              Contact Enterprise
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-slate-100/50 dark:bg-slate-900/20 border-t border-slate-200/50 dark:border-slate-900">
        <div className="max-w-xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Have Questions?</h2>
            <p className="mt-3 text-slate-500 dark:text-slate-400">Drop us a line and our e-commerce security engineers will help you setup.</p>
          </div>
          <form onSubmit={handleContactSubmit} className="p-8 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Name</label>
              <input 
                type="text" 
                required
                value={contactForm.name} 
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                placeholder="Your Name"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Email Address</label>
              <input 
                type="email" 
                required
                value={contactForm.email} 
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Message</label>
              <textarea 
                rows="4" 
                required
                value={contactForm.message} 
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                placeholder="Tell us about your return volume and warehouse workflow..."
              ></textarea>
            </div>
            <button 
              type="submit" 
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
            >
              Send Message
            </button>
            {contactSubmitted && (
              <p className="text-center text-sm font-medium text-emerald-600 animate-pulse">
                Thank you! Your inquiry was sent successfully. We will reach back within 24 hours.
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 font-bold text-slate-400">
            <ShieldAlert className="w-5 h-5 text-indigo-500" />
            <span>ShieldIQ Inc.</span>
          </div>
          <span className="text-sm text-slate-400">
            &copy; 2026 ShieldIQ. All rights reserved. Protect your warehouse checks.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
