import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ShoppingBag,
  User,
  LogOut,
  Menu,
  X,
  Shield,
  Wallet,
  CalendarCheck,
  Award,
  LifeBuoy,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePlanner } from '../../context/PlannerContext';
import Button from '../common/Button';
import ThemeToggle from '../common/ThemeToggle';

/**
 * UNIT II & VI: NAVBAR COMPONENT
 * Implements React Router NavLink active state, Context consumption, and responsive drawer.
 */
export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalBottlesPerDay } = usePlanner();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 py-1 px-3 rounded-full ${
      isActive
        ? 'bg-brand-50 text-brand-700 font-semibold shadow-sm'
        : 'text-slate-600 hover:text-brand-600 hover:bg-slate-50'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 to-citrus-500 flex items-center justify-center text-white shadow-md shadow-brand-600/25 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center">
              Juice<span className="text-brand-600">Tech</span>
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-slate-400 font-semibold -mt-1">
              Fresh Daily
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/" className={navLinkClasses}>
            Home
          </NavLink>
          <NavLink to="/juices" className={navLinkClasses}>
            Juice Catalogue
          </NavLink>
          {isAuthenticated && isAdmin ? (
            <NavLink to="/admin" className={navLinkClasses}>
              <span className="flex items-center gap-1.5 text-amber-700">
                <Shield className="w-4 h-4" />
                Admin Portal
              </span>
            </NavLink>
          ) : (
            <>
              <NavLink to="/planner" className={navLinkClasses}>
                Juice Planner
              </NavLink>
              <NavLink to="/redux-demo" className={navLinkClasses}>
                <span className="flex items-center gap-1.5 text-citrus-600">
                  <Award className="w-4 h-4" />
                  Eco-Rewards &amp; Recycling
                </span>
              </NavLink>
            </>
          )}
        </nav>

        {/* Action & Profile Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {/* Day / Dark / System Theme Icon */}
          <ThemeToggle />

          {/* Planner Cart Indicator (Customer/Guest only) */}
          {!(isAuthenticated && isAdmin) && (
            <Link
              to="/planner"
              className="relative p-2.5 text-slate-600 hover:text-brand-600 hover:bg-brand-50 rounded-full transition-colors"
              title="View Juice Planner"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalBottlesPerDay > 0 && (
                <span className="absolute -top-1 -right-1 bg-citrus-500 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-sm animate-bounce">
                  {totalBottlesPerDay}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 p-1.5 pl-3 rounded-full border border-slate-200 hover:border-brand-400 bg-white transition-all shadow-sm"
              >
                <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="text-xs font-semibold text-slate-700 pr-1">{user?.name?.split(' ')[0]}</span>
              </button>

              {/* User Dropdown Menu */}
              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                  onClick={() => setUserDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-800">{user?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                    {!isAdmin && (
                      <div className="mt-2 flex items-center justify-between text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
                        <span className="flex items-center gap-1">
                          <Wallet className="w-3.5 h-3.5" /> Balance:
                        </span>
                        <span>₹{user?.walletBalance ?? 0}</span>
                      </div>
                    )}
                  </div>

                  {isAdmin ? (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-amber-700 bg-amber-50/50 hover:bg-amber-100/60"
                    >
                      <Shield className="w-4 h-4 text-amber-600" />
                      Admin Portal
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <CalendarCheck className="w-4 h-4 text-slate-400" />
                        Dashboard & Deliveries
                      </Link>

                      <Link
                        to="/subscriptions"
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <ShoppingBag className="w-4 h-4 text-slate-400" />
                        My Subscriptions
                      </Link>

                      <Link
                        to="/wallet"
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <Wallet className="w-4 h-4 text-slate-400" />
                        Digital Wallet
                      </Link>

                      <Link
                        to="/helpdesk"
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                      >
                        <LifeBuoy className="w-4 h-4 text-slate-400" />
                        Helpdesk & Feedback
                      </Link>
                    </>
                  )}

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link to="/login">
                <Button variant="ghost" size="sm" icon={User}>
                  Customer Login
                </Button>
              </Link>
              <Link to="/admin/login">
                <Button
                  variant="outline"
                  size="sm"
                  icon={Shield}
                  className="border-amber-500 text-amber-700 hover:bg-amber-50 focus:ring-amber-500"
                >
                  Admin Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          {!(isAuthenticated && isAdmin) && (
            <Link to="/planner" className="relative p-2 text-slate-600">
              <ShoppingBag className="w-5 h-5" />
              {totalBottlesPerDay > 0 && (
                <span className="absolute -top-1 -right-1 bg-citrus-500 text-white font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {totalBottlesPerDay}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-3">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-50 rounded-xl"
          >
            Home
          </NavLink>
          <NavLink
            to="/juices"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-50 rounded-xl"
          >
            Juice Catalogue
          </NavLink>
          {!(isAuthenticated && isAdmin) && (
            <>
              <NavLink
                to="/planner"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-50 rounded-xl"
              >
                Juice Planner
              </NavLink>
              <NavLink
                to="/redux-demo"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-medium text-citrus-600 hover:bg-citrus-50 rounded-xl"
              >
                Eco-Rewards &amp; Recycling
              </NavLink>
            </>
          )}

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {isAuthenticated ? (
              <>
                <div className="px-3 py-1 text-xs text-slate-500">
                  Logged in as <strong className="text-slate-800">{user?.name}</strong>
                </div>
                {isAdmin ? (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 text-sm font-semibold text-amber-700 bg-amber-50 rounded-xl"
                  >
                    Admin Portal
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-xl"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/subscriptions"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-xl"
                    >
                      My Subscriptions
                    </Link>
                    <Link
                      to="/wallet"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-xl"
                    >
                      Wallet (₹{user?.walletBalance ?? 0})
                    </Link>
                    <Link
                      to="/helpdesk"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-xl"
                    >
                      Helpdesk & Feedback
                    </Link>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-xl"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full" icon={User}>
                    Customer Login
                  </Button>
                </Link>
                <Link to="/admin/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="outline"
                    className="w-full border-amber-500 text-amber-700 hover:bg-amber-50"
                    icon={Shield}
                  >
                    Admin Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
