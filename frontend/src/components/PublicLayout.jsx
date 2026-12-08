import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import Navbar from './Navbar';
import MotionBackground from './MotionBackground';

export default function PublicLayout({ children }) {
  return (
    <div className="relative min-h-screen flex flex-col bg-slate-50 dark:bg-[#070b16] text-slate-900 dark:text-slate-100 overflow-x-hidden">
      <MotionBackground variant="hero" />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>
      <footer className="relative z-10 border-t border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-[#070b16]/70 backdrop-blur-md py-10 mt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-500" aria-hidden="true" />
            <span className="font-heading font-semibold text-slate-800 dark:text-white">
              MarketMate AI
            </span>
            <span>— Friendly AI Marketing for Local Businesses</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link to="/features" className="hover:text-teal-500">Features</Link>
            <Link to="/how-it-works" className="hover:text-teal-500">How It Works</Link>
            <Link to="/pricing" className="hover:text-teal-500">Pricing</Link>
            <Link to="/faq" className="hover:text-teal-500">FAQ</Link>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" /> Privacy-First &amp; Secure
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
