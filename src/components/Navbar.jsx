import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, LogIn, LogOut, User, Menu, X, Utensils } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const Navbar = ({ onCartToggle }) => {
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    return user.role === 'restaurant' ? '/restaurant-dashboard' : '/customer-dashboard';
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0 group">
            <div className="p-2 bg-gradient-to-br from-orange-400 to-orange-600 text-white rounded-xl shadow-md group-hover:rotate-6 transition-transform">
              <Utensils className="w-5 h-5" />
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-orange-500 to-amber-600 bg-clip-text text-transparent tracking-tight">
              AntigravityEats
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/' 
                  ? 'text-orange-500' 
                  : 'text-gray-600 dark:text-gray-300 hover:text-orange-500'
              }`}
            >
              Home
            </Link>
            {token && (
              <Link 
                to={getDashboardLink()} 
                className={`text-sm font-semibold transition-colors ${
                  location.pathname.includes('dashboard') 
                    ? 'text-orange-500' 
                    : 'text-gray-600 dark:text-gray-300 hover:text-orange-500'
                }`}
              >
                Dashboard
              </Link>
            )}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Cart Icon */}
            {(!user || user.role === 'customer') && (
              <button
                onClick={onCartToggle}
                className="relative p-2.5 bg-gray-50 hover:bg-orange-50 dark:bg-gray-800 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:text-orange-500 dark:hover:text-orange-400 rounded-xl transition-all duration-200"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900 shadow-sm animate-bounce">
                    {totalItems}
                  </span>
                )}
              </button>
            )}

            {/* Authentication States */}
            {token && user ? (
              <div className="flex items-center space-x-4">
                <Link
                  to={getDashboardLink()}
                  className="flex items-center space-x-2 text-sm font-bold text-gray-800 dark:text-white hover:text-orange-500 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-xs font-black shadow-sm uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2.5 bg-gray-50 hover:bg-red-50 dark:bg-gray-800 dark:hover:bg-red-950/20 text-gray-500 hover:text-red-500 rounded-xl transition-colors duration-200"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-orange-500 transition-colors px-4 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-850"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl transition-colors shadow-sm hover:shadow-md"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-3">
            {/* Mobile Cart */}
            {(!user || user.role === 'customer') && (
              <button
                onClick={onCartToggle}
                className="relative p-2 text-gray-700 dark:text-gray-300"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white dark:border-gray-900">
                    {totalItems}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-850 bg-white dark:bg-gray-900 px-4 py-4 space-y-3 shadow-inner">
          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-base font-semibold text-gray-700 dark:text-gray-300 hover:text-orange-500 py-2"
          >
            Home
          </Link>
          {token && (
            <Link
              to={getDashboardLink()}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-base font-semibold text-gray-700 dark:text-gray-300 hover:text-orange-500 py-2"
            >
              Dashboard
            </Link>
          )}

          <div className="border-t border-gray-100 dark:border-gray-800 my-2 pt-3">
            {token && user ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-2 py-1">
                  <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 text-sm font-bold bg-red-50 dark:bg-red-950/20 text-red-500 py-2.5 rounded-xl border border-red-100/55 dark:border-red-950/40"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center text-sm font-bold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 py-2.5 rounded-xl hover:bg-gray-50"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-xl shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
