import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';
import Alert from '../common/Alert';
import { loginSchema } from '../utils/validators';

/**
 * UNIT IV: CONTROLLED FORMS, VALIDATION & AUTHENTICATION
 * Demonstrates: Controlled components, Zod client-side schema parsing,
 * Context API login execution, and university demo quick-fill buttons.
 */
export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const requestedFrom = location.state?.from?.pathname;

  // Redirect already-authenticated users to their respective portal
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');

    // Zod validation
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
        const loggedInRole = res.user?.role;
        if (loggedInRole === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          const customerTarget =
            requestedFrom && requestedFrom !== '/admin' ? requestedFrom : '/dashboard';
          navigate(customerTarget, { replace: true });
        }
      } else {
        setServerError(res.message || 'Invalid credentials.');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick fill helper for University Viva Demonstration
  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 p-8 shadow-xl space-y-7">
        {/* Brand header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-citrus-500 flex items-center justify-center text-white mx-auto shadow-md shadow-brand-600/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Welcome Back to JuiceTech
          </h2>
          <p className="text-xs text-slate-500">
            Log in to manage your daily juice subscriptions & digital wallet
          </p>
        </div>

        {serverError && <Alert type="error" message={serverError} />}

        {/* Demo Fast-Login Buttons for Examiners & Viva */}
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              ⚡ Demo Quick-Fill
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillCredentials('student@juicetech.com', 'student123')}
              className="px-3 py-1.5 bg-white hover:bg-emerald-50 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 transition-colors text-center"
            >
              Demo Student
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('admin@juicetech.com', 'admin123')}
              className="px-3 py-1.5 bg-white hover:bg-amber-50 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-amber-700 hover:border-amber-300 transition-colors text-center"
            >
              Demo Admin
            </button>
          </div>
        </div>

        {/* Controlled Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="student@juicetech.com"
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
                    : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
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
            className="w-full mt-2"
            icon={ArrowRight}
          >
            Log In to Account
          </Button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-bold text-brand-600 hover:underline">
            Register as Customer
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
