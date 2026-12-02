import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-8 pb-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-6 border-b border-slate-800">

          {/* Brand Info */}
          <div className="space-y-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-500 to-citrus-400 flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-extrabold text-white tracking-tight">
                Juice<span className="text-brand-400">Tech</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Freshness Delivered, Your Way. Raw, organic, cold-pressed fruit juices crafted daily.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-brand-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Unpasteurized & Pure
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Explore Juices</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><Link to="/juices" className="hover:text-brand-400 transition-colors">All Cold-Pressed Juices</Link></li>
              <li><Link to="/juices?category=Detox+Greens" className="hover:text-brand-400 transition-colors">Detox Greens Collection</Link></li>
              <li><Link to="/juices?category=Immunity+Citrus" className="hover:text-brand-400 transition-colors">Immunity Citrus Blends</Link></li>
              <li><Link to="/juices?category=Energy+Boosters" className="hover:text-brand-400 transition-colors">Energy & Stamina Boosters</Link></li>
            </ul>
          </div>

          {/* Subscription Plans */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Subscription</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><Link to="/planner" className="hover:text-brand-400 transition-colors">Custom Box Planner</Link></li>
              <li><Link to="/redux-demo" className="hover:text-brand-400 transition-colors">Eco-Rewards & Recycling</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-400 transition-colors">Manage Deliveries</Link></li>
              <li><Link to="/wallet" className="hover:text-brand-400 transition-colors">Student Digital Wallet</Link></li>
            </ul>
          </div>

          {/* Team JuiceTech */}
          <div className="space-y-1.5 bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60">
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-citrus-400">
              Team JuiceTech
            </span>
            <h4 className="text-xs font-bold text-white">
              Web App Development with ReactJS
            </h4>
            <p className="text-[11px] text-slate-400 leading-snug">
              3rd-year B.Tech CSE Student project at Lovely Professional University.
            </p>
            <div className="pt-1.5 text-[10px] text-slate-400 border-t border-slate-700/60">
              Vite • React 18 • Supabase • Express • Redux
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center text-[11px] text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} JuiceTech Platform. All rights reserved.</p>
          <span className="hidden sm:inline">•</span>
          <p>Crafted by Team JuiceTech</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
