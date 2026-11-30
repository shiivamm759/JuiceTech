import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, ShieldCheck, Truck, RefreshCw, Mail } from 'lucide-react';

/**
 * UNIT II: FOOTER COMPONENT
 * Clean, structured semantic footer with university course attribution.
 */
export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-500 to-citrus-400 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Juice<span className="text-brand-400">Tech</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Freshness Delivered, Your Way. Raw, organic, cold-pressed fruit juices crafted daily and delivered to your doorstep.
            </p>
            <div className="flex items-center gap-2 text-xs text-brand-400 font-medium">
              <ShieldCheck className="w-4 h-4" /> 100% Unpasteurized & Pure
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Explore Juices</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/juices" className="hover:text-brand-400 transition-colors">
                  All Cold-Pressed Juices
                </Link>
              </li>
              <li>
                <Link to="/juices?category=Detox+Greens" className="hover:text-brand-400 transition-colors">
                  Detox Greens Collection
                </Link>
              </li>
              <li>
                <Link to="/juices?category=Immunity+Citrus" className="hover:text-brand-400 transition-colors">
                  Immunity Citrus Blends
                </Link>
              </li>
              <li>
                <Link to="/juices?category=Energy+Boosters" className="hover:text-brand-400 transition-colors">
                  Energy & Stamina Boosters
                </Link>
              </li>
            </ul>
          </div>

          {/* Subscription Plans */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Subscription</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/planner" className="hover:text-brand-400 transition-colors">
                  Custom Box Planner
                </Link>
              </li>
              <li>
                <Link to="/redux-demo" className="hover:text-brand-400 transition-colors">
                  Eco-Rewards & Recycling
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-brand-400 transition-colors">
                  Manage Deliveries
                </Link>
              </li>
              <li>
                <Link to="/wallet" className="hover:text-brand-400 transition-colors">
                  Student Digital Wallet
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic Project Info */}
          <div className="space-y-3 bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-citrus-400">
              Academic Submission
            </span>
            <h4 className="text-sm font-bold text-white">INT252 – Web App Development with ReactJS</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Developed as a 3rd-year B.Tech CSE capstone subject project at Lovely Professional University.
            </p>
            <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-700/60">
              Vite • React 18 • Supabase (PostgreSQL) • Express • Redux • React Query
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} JuiceTech Platform. Built for University Viva & Academic Evaluation.</p>
          <p className="flex items-center gap-1.5">
            Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> by 3rd-Year B.Tech CSE
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
