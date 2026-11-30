import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  ShoppingBag,
  Clock,
  Wallet,
  Shield,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * UNIT II & VI: DASHBOARD SIDEBAR NAVIGATION
 * NavLink highlighting active sub-routes.
 */
export const Sidebar = () => {
  const { isAdmin } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-150 ${
      isActive
        ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20 font-semibold'
        : 'text-slate-600 hover:text-brand-700 hover:bg-brand-50/60'
    }`;

  return (
    <aside className="w-full md:w-64 bg-white rounded-3xl border border-slate-100 p-4 shadow-sm flex flex-col gap-2">
      <div className="px-4 py-3 mb-1 border-b border-slate-100">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Account Portal
        </span>
      </div>

      <nav className="flex flex-col gap-1.5">
        <NavLink to="/dashboard" end className={navLinkClass}>
          <LayoutDashboard className="w-4 h-4" />
          Overview
        </NavLink>

        <NavLink to="/planner" className={navLinkClass}>
          <CalendarCheck className="w-4 h-4" />
          Juice Planner
        </NavLink>

        <NavLink to="/subscriptions" className={navLinkClass}>
          <ShoppingBag className="w-4 h-4" />
          My Subscriptions
        </NavLink>

        <NavLink to="/orders" className={navLinkClass}>
          <Clock className="w-4 h-4" />
          Order History
        </NavLink>

        <NavLink to="/wallet" className={navLinkClass}>
          <Wallet className="w-4 h-4" />
          Digital Wallet
        </NavLink>

        <NavLink to="/redux-demo" className={navLinkClass}>
          <Award className="w-4 h-4 text-citrus-500" />
          Eco-Rewards
        </NavLink>

        {isAdmin && (
          <div className="pt-3 mt-2 border-t border-slate-100">
            <span className="block px-4 pb-2 text-[10px] font-bold uppercase tracking-wider text-amber-600">
              Admin Access
            </span>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-150 ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20 font-semibold'
                    : 'text-amber-800 hover:bg-amber-50'
                }`
              }
            >
              <Shield className="w-4 h-4 text-current" />
              Admin Management
            </NavLink>
          </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
