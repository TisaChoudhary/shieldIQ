import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldAlert, 
  ArrowRight, 
  Check, 
  Scale, 
  Zap, 
  BarChart3, 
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
      desc: "Compare origin carrier shipping weights against return scan weights to identify substituted contents."
    },
    {
      icon: ShieldAlert,
      title: "Fraud Risk Scoring",
      desc: "Receive real-time risk scores (0-100) mapped to Low, Medium, and High-risk categories."
    },
    {
      icon: Zap,
      title: "Automated Fraud Alerts",
      desc: "Generate alerts immediately upon scanning package weight discrepancies at the receiving dock."
    },
    {
      icon: BarChart3,
      title: "Sellers Analytics Console",
      desc: "Monitor safe vs. suspicious returns and track fraud trends across various product lines."
    }
  ];

  const steps = [
    { num: "01", title: "Record Shipments", desc: "Log order reference IDs and original package weights into the system." },
    { num: "02", title: "Scan Returns", desc: "Input returned package weights when items arrive at the warehouse." },
    { num: "03", title: "Automated Analysis", desc: "Our fraud engine compares weights and determines the mismatch percentage." },
    { num: "04", title: "Resolve Alerts", desc: "Flag suspicious claims for inspection, or approve refunds for matching packages." }
  ];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-none">
      
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 dark:bg-slate-950 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <ShieldAlert className="w-5 h-5 text-slate-800 dark:text-slate-200" />
            <span className="text-sm font-bold tracking-tight">ShieldIQ</span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-slate-200">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-slate-200">How It Works</a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-slate-200">Pricing</a>
            <a href="#contact" className="hover:text-slate-900 dark:hover:text-slate-200">Contact</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link to="/login" className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200">
              Log In
            </Link>
            <Link to="/signup" className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 transition-none">
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Icon */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-1.5 text-slate-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden px-4 pt-2 pb-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-2 text-xs font-semibold">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-250">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-250">How It Works</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-250">Pricing</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-250">Contact</a>
            <hr className="border-slate-100 dark:border-slate-800" />
            <div className="flex flex-col gap-2 pt-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-250">
                Log In
              </Link>
              <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="text-center py-2 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 rounded">
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="py-20 lg:py-28 border-b border-slate-200 dark:border-slate-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            Automated Return Fraud Mitigation <br/>
            via Weight Discrepancy Auditing
          </h1>
          <p className="mt-4 max-w-xl mx-auto text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            ShieldIQ compares original carrier shipment weights with return package scan metrics. Flag empty boxes, incorrect products, and item swaps systematically.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/signup" className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 transition-none flex items-center justify-center gap-1.5">
              Create Seller Account <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a href="#how-it-works" className="w-full sm:w-auto px-5 py-2.5 bg-white border border-slate-250 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:hover:bg-slate-850 rounded text-xs font-semibold transition-none flex items-center justify-center">
              Documentation
            </a>
          </div>
        </div>
      </section>

      {/* Features Column */}
      <section id="features" className="py-16 max-w-5xl mx-auto px-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-8">Platform Features</h2>
        <div className="grid md:grid-cols-2 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="flex gap-3 items-start">
                <div className="p-2 border border-slate-200 text-slate-800 dark:border-slate-850 dark:text-slate-350 rounded bg-slate-50 dark:bg-slate-900">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{feat.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works List */}
      <section id="how-it-works" className="py-16 border-t border-slate-200 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-8">Fulfillment Workflow</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, idx) => (
              <div key={idx} className="p-5 border border-slate-200 bg-white rounded dark:border-slate-800 dark:bg-slate-900">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 block mb-2">{step.num}</span>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">{step.title}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Grid */}
      <section id="pricing" className="py-16 max-w-5xl mx-auto px-4 border-t border-slate-200 dark:border-slate-900">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-8">Platform Plans</h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          {/* Free */}
          <div className="p-6 border border-slate-200 dark:border-slate-800 rounded flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider">Starter</h3>
              <p className="text-xs text-slate-400 mt-1">Manual audits for micro stores</p>
              <div className="my-4">
                <span className="text-3xl font-bold table-num">$0</span>
                <span className="text-slate-400 text-xs"> / mo</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-slate-400" /> Up to 50 monthly orders</li>
                <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-slate-400" /> Standard weight calculations</li>
              </ul>
            </div>
            <Link to="/signup" className="mt-6 block text-center py-2 border border-slate-300 text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-350 dark:hover:bg-slate-850 rounded text-xs font-semibold">
              Get Started
            </Link>
          </div>

          {/* Pro */}
          <div className="p-6 border-2 border-slate-900 dark:border-slate-100 rounded flex flex-col justify-between relative bg-slate-50/50 dark:bg-slate-900/10">
            <span className="absolute top-0 right-4 -translate-y-1/2 bg-slate-900 text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase dark:bg-slate-100 dark:text-slate-900">Standard</span>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider">Growth Pro</h3>
              <p className="text-xs text-slate-400 mt-1">For active e-commerce brands</p>
              <div className="my-4">
                <span className="text-3xl font-bold table-num">$79</span>
                <span className="text-slate-400 text-xs"> / mo</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-slate-900 dark:text-slate-100" /> Up to 1,000 monthly orders</li>
                <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-slate-900 dark:text-slate-100" /> Advanced fraud scoring parameters</li>
                <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-slate-900 dark:text-slate-100" /> Dashboard Analytics charts</li>
              </ul>
            </div>
            <Link to="/signup" className="mt-6 block text-center py-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900">
              Get Started
            </Link>
          </div>

          {/* Enterprise */}
          <div className="p-6 border border-slate-200 dark:border-slate-800 rounded flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider">Enterprise</h3>
              <p className="text-xs text-slate-400 mt-1">High-volume fulfillment API access</p>
              <div className="my-4">
                <span className="text-3xl font-bold table-num">$249</span>
                <span className="text-slate-400 text-xs"> / mo</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-slate-400" /> Unlimited monthly orders</li>
                <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-slate-400" /> API integration and dev webhooks</li>
              </ul>
            </div>
            <a href="#contact" className="mt-6 block text-center py-2 border border-slate-200 text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-850 rounded text-xs font-semibold">
              Contact Sales
            </a>
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="contact" className="py-16 border-t border-slate-200 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
        <div className="max-w-md mx-auto px-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center mb-6">Contact Logistics Support</h2>
          <form onSubmit={handleContactSubmit} className="p-5 border border-slate-200 bg-white rounded dark:bg-slate-900 dark:border-slate-800 space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-450">Name</label>
              <input 
                type="text" 
                required
                value={contactForm.name} 
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 text-xs focus:outline-none focus:border-slate-500"
                placeholder="Jane Logistics"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-450">Email Address</label>
              <input 
                type="email" 
                required
                value={contactForm.email} 
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 text-xs focus:outline-none focus:border-slate-500"
                placeholder="jane@merchant.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-450">Message</label>
              <textarea 
                rows="3" 
                required
                value={contactForm.message} 
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 text-xs focus:outline-none focus:border-slate-500"
                placeholder="Details of your return operations..."
              ></textarea>
            </div>
            <button 
              type="submit" 
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 text-xs font-semibold rounded"
            >
              Submit Inquiry
            </button>
            {contactSubmitted && (
              <p className="text-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Inquiry registered successfully. We will follow up shortly.
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-450 text-slate-400">
          <span>ShieldIQ Systems.</span>
          <span>
            &copy; 2026 ShieldIQ. All rights reserved. E-commerce Security auditing tool.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
