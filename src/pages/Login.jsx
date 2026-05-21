import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Utensils } from 'lucide-react';
import { api } from '../utils/api';

export const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleQuickLogin = (email, password) => {
    setFormData({ email, password });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await api.post('/auth/login', {
        email: formData.email.trim(),
        password: formData.password,
      });

      // Save token and user details to localStorage
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Redirect based on role
      const redirectParam = searchParams.get('redirect');
      if (redirectParam) {
        navigate(`/${redirectParam}`);
      } else {
        if (data.user.role === 'customer') {
          navigate('/customer-dashboard');
        } else if (data.user.role === 'restaurant') {
          navigate('/restaurant-dashboard');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/50 via-white to-amber-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center">
        <Link to="/" className="flex items-center space-x-2 mb-6 group">
          <div className="p-2 bg-gradient-to-br from-orange-400 to-orange-600 text-white rounded-xl shadow-md group-hover:rotate-6 transition-transform">
            <Utensils className="w-5 h-5" />
          </div>
          <span className="text-xl font-black bg-gradient-to-r from-orange-500 to-amber-600 bg-clip-text text-transparent">
            AntigravityEats
          </span>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          Welcome back
        </h2>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider">
          Sign in to satisfy your cravings
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-900 py-8 px-4 shadow-xl sm:rounded-3xl border border-gray-100 dark:border-gray-800 sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-950/40 text-red-650 dark:text-red-400 text-xs font-semibold px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-md hover:shadow-lg disabled:bg-orange-400 disabled:shadow-none flex items-center justify-center space-x-2 text-sm mt-6"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Quick-test Logins */}
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
            <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">
              ⚡ Quick Demo Login
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickLogin('customer@test.com', 'password123')}
                className="py-2.5 px-3 bg-gray-50 hover:bg-orange-50/50 dark:bg-gray-800 dark:hover:bg-gray-750 border border-gray-200 dark:border-gray-750 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Test Customer
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('restaurant@test.com', 'password123')}
                className="py-2.5 px-3 bg-gray-50 hover:bg-orange-50/50 dark:bg-gray-800 dark:hover:bg-gray-750 border border-gray-200 dark:border-gray-750 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Test Restaurant
              </button>
            </div>
          </div>

          {/* Redirect to register */}
          <div className="mt-6 text-center text-xs">
            <span className="text-gray-500 dark:text-gray-400">Don't have an account? </span>
            <Link to="/register" className="font-bold text-orange-500 hover:text-orange-600">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
