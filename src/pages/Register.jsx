import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Sparkles, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../common/Button';
import Input from '../common/Input';
import Alert from '../common/Alert';
import { registerSchema } from '../utils/validators';

/**
 * UNIT IV: REGISTRATION FORM WITH SCHEMA VALIDATION
 * Demonstrates: Multi-field controlled state, Zod refine rules for password matching,
 * error state rendering, and role assignment.
 */
export const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear specific field error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');

    // Zod schema validation
    const result = registerSchema.safeParse(formData);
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
      const res = await register(formData);
      if (res.success) {
        navigate(res.user?.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      } else {
        setServerError(res.message || 'Registration failed.');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Server error during registration.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-citrus-500 flex items-center justify-center text-white mx-auto shadow-md shadow-brand-600/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Create JuiceTech Account
          </h2>
          <p className="text-xs text-slate-500">
            Unlock 10% subscription discounts and ₹500 welcome credit bonus
          </p>
        </div>

        {serverError && <Alert type="error" message={serverError} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            name="name"
            icon={User}
            placeholder="Shivam Sharma"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
          />

          <Input
            label="Email Address"
            type="email"
            name="email"
            icon={Mail}
            placeholder="student@juicetech.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />

          <Input
            label="Phone Number"
            name="phone"
            icon={Phone}
            placeholder="+91 98123 45678"
            value={formData.phone}
            onChange={handleChange}
            error={errors.phone}
          />

          <Input
            label="Password"
            type="password"
            name="password"
            icon={Lock}
            placeholder="Min 6 characters"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            icon={Lock}
            placeholder="Repeat password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />

          {/* Account Role Selector for Viva Demonstration */}
          <div className="space-y-1.5 pt-1">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Account Role (Academic Toggle)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`p-3 rounded-2xl border text-center cursor-pointer transition-all ${
                  formData.role === 'customer'
                    ? 'border-brand-600 bg-brand-50/50 text-brand-800 ring-2 ring-brand-500 font-bold'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="customer"
                  checked={formData.role === 'customer'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className="block text-xs">Customer</span>
                <span className="block text-[10px] text-slate-400">Regular subscriber</span>
              </label>

              <label
                className={`p-3 rounded-2xl border text-center cursor-pointer transition-all ${
                  formData.role === 'admin'
                    ? 'border-amber-600 bg-amber-50/50 text-amber-900 ring-2 ring-amber-500 font-bold'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="admin"
                  checked={formData.role === 'admin'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className="block text-xs">Admin</span>
                <span className="block text-[10px] text-slate-400">Inventory & orders</span>
              </label>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full mt-4"
            icon={ArrowRight}
          >
            Create My Account
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-brand-600 hover:underline">
            Log in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
