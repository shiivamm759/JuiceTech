import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Shield, ArrowRight, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';
import Alert from '../common/Alert';
import ThemeToggle from '../components/common/ThemeToggle';
import { loginSchema } from '../utils/validators';

/**
 * Dedicated Admin Portal Login (/admin/login)
 * Strictly restricted to accounts with role === 'admin'.
 */
export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        if (res.user?.role !== 'admin') {
          logout();
          setServerError('Access denied: This login is restricted to Admin accounts only.');
          return;
        }
        navigate('/admin', { replace: true });
      } else {
        setServerError(res.message || 'Invalid admin credentials.');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Admin login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillAdminDemo = () => {
    setEmail('admin@juicetech.com');
    setPassword('admin123');
    setErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] flex flex-col">
      {/* Top Dark-Green Admin Bar */}
      <header className="w-full bg-[#13381f] text-white border-b border-emerald-900/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg font-extrabold tracking-tight text-white">JuiceTech</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              <Shield className="w-3 h-3" />
              ADMIN PORTAL
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle variant="admin" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800/70 hover:bg-emerald-700/80 border border-emerald-700 text-xs font-semibold text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Storefront
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#13381f] text-amber-400 flex items-center justify-center mx-auto shadow-md border border-amber-400/30">
              <Shield className="w-6 h-6" />
            </div>
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-amber-600">
              Role-Based Access Control
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Admin Control Center Login
            </h2>
            <p className="text-xs text-slate-500">
              Sign in with an administrator account to manage orders, subscriptions, and menu items.
            </p>
          </div>

          {/* Role Portal Switcher Buttons */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
            <Link
              to="/login"
              className="py-2 px-3 rounded-xl text-xs font-semibold text-center text-slate-600 hover:text-brand-700 transition-colors"
            >
              Customer Login
            </Link>
            <Link
              to="/admin/login"
              className="py-2 px-3 rounded-xl text-xs font-bold text-center bg-[#13381f] text-amber-300 shadow-xs"
            >
              Admin Login
            </Link>
          </div>

          {serverError && <Alert type="error" message={serverError} />}

          {/* Demo Admin Quick-Fill */}
          <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200/60 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              ⚡ Demo Admin Access
            </span>
            <button
              type="button"
              onClick={fillAdminDemo}
              className="px-3 py-1.5 bg-white hover:bg-amber-100 border border-amber-300 rounded-xl text-[11px] font-semibold text-amber-800 transition-colors"
            >
              Fill Admin Credentials
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email Address"
              type="email"
              icon={Mail}
              placeholder="admin@juicetech.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`block w-full rounded-xl border bg-white pl-10 pr-10 py-2.5 text-sm transition-all ${
                    errors.password
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-500 font-medium">{errors.password}</p>}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full mt-2 bg-[#13381f] hover:bg-[#1a4b2a]"
              icon={ArrowRight}
            >
              Sign In to Admin Console
            </Button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-3 border-t border-slate-100">
            Looking for your customer account?{' '}
            <Link to="/login" className="font-bold text-brand-600 hover:underline">
              Customer Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
