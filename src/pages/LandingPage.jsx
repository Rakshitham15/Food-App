import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Truck, ShieldCheck, Clock, ArrowRight, Star } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const LandingPage = ({ onCartToggle }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('/login?redirect=customer-dashboard');
    }
  };

  const handleCTA = () => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/customer-dashboard');
    } else {
      navigate('/login');
    }
  };

  const categories = [
    { name: 'Burgers', icon: '🍔', desc: 'Flame-grilled' },
    { name: 'Pizza', icon: '🍕', desc: 'Wood-fired' },
    { name: 'Sushi', icon: '🍣', desc: 'Fresh & raw' },
    { name: 'Salads', icon: '🥗', desc: 'Healthy & fresh' },
    { name: 'Mexican', icon: '🌮', desc: 'Spicy tacos' },
    { name: 'Desserts', icon: '🍩', desc: 'Sweet treats' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50/50 via-white to-amber-50/30 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
      <Navbar onCartToggle={onCartToggle} />

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:py-24 md:py-32 flex flex-col md:flex-row items-center justify-between gap-12 flex-grow">
        {/* Left Content */}
        <div className="flex-1 text-center md:text-left space-y-6 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-orange-100/70 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            <span>🚀 Hyper-local delivery in under 30 mins</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gray-900 dark:text-white leading-[1.1] tracking-tight">
            Crave it? <br />
            We <span className="bg-gradient-to-r from-orange-500 to-amber-600 bg-clip-text text-transparent">deliver it.</span> Fast.
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 font-medium max-w-xl">
            Order delicious meals from your city's favorite restaurants and track them in real-time. Satisfy your hunger instantly.
          </p>

          {/* Search CTA */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-lg mt-8 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter your delivery address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 dark:text-white shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3.5 rounded-2xl transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 text-sm"
            >
              <span>Search</span>
            </button>
          </form>

          {/* CTA Links */}
          <div className="flex items-center justify-center md:justify-start space-x-4 pt-4">
            <button
              onClick={handleCTA}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-8 rounded-2xl shadow-md hover:shadow-lg transition-all text-sm flex items-center space-x-1"
            >
              <span>Explore Menu</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 font-semibold py-3.5 px-8 rounded-2xl transition-all text-sm shadow-sm"
            >
              Partner Login
            </button>
          </div>
        </div>

        {/* Right Graphic/Mockup */}
        <div className="flex-1 max-w-md w-full relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-orange-400 to-amber-500 rounded-full blur-3xl opacity-20 dark:opacity-30 transform scale-110 -z-10" />
          <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-4">
              <span className="text-sm font-bold text-gray-900 dark:text-white">🔥 Trending Near You</span>
              <span className="text-xs text-orange-500 font-bold hover:underline cursor-pointer">See All</span>
            </div>
            
            {/* Seed Restaurant Mock Cards */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100/50 dark:border-gray-800">
                <img 
                  src="/assets/burger.png" 
                  alt="Burger Bistro" 
                  className="w-14 h-14 object-cover rounded-xl bg-gray-100" 
                  onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150"; }}
                />
                <div className="flex-grow min-w-0">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate">Burger Bistro</h4>
                  <p className="text-xs text-gray-500 truncate">Burgers & Shakes</p>
                  <div className="flex items-center space-x-2.5 mt-1.5 text-[10px] text-gray-600 dark:text-gray-400 font-semibold">
                    <span className="flex items-center text-amber-500"><Star className="w-3 h-3 fill-current mr-0.5" /> 4.8</span>
                    <span>•</span>
                    <span>15-25 min</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100/50 dark:border-gray-800">
                <img 
                  src="/assets/pizza.png" 
                  alt="Bella Italia" 
                  className="w-14 h-14 object-cover rounded-xl bg-gray-100" 
                  onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=150"; }}
                />
                <div className="flex-grow min-w-0">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate">Bella Italia</h4>
                  <p className="text-xs text-gray-500 truncate">Wood-fired Pizza</p>
                  <div className="flex items-center space-x-2.5 mt-1.5 text-[10px] text-gray-600 dark:text-gray-400 font-semibold">
                    <span className="flex items-center text-amber-500"><Star className="w-3 h-3 fill-current mr-0.5" /> 4.7</span>
                    <span>•</span>
                    <span>20-35 min</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Visual Features Section */}
      <section className="bg-gray-50 dark:bg-gray-950 py-16 sm:py-24 border-y border-gray-100 dark:border-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Why AntigravityEats?</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              We focus on delivering high-quality, hot meals with premium customer care.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow text-center space-y-4">
              <div className="inline-flex p-4 bg-orange-50 dark:bg-orange-950/20 text-orange-500 rounded-2xl">
                <Truck className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Lightning Fast Delivery</h3>
              <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                Our delivery champions are strategically positioned to ensure your food arrives steaming hot in under 30 minutes.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow text-center space-y-4">
              <div className="inline-flex p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-2xl">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Trusted Restaurants Only</h3>
              <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                We strict-audit hygiene, food quality, and customer service reviews before letting any restaurant onto our platform.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow text-center space-y-4">
              <div className="inline-flex p-4 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-2xl">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Real-Time GPS Tracking</h3>
              <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                Never wonder where your food is. Watch your courier's journey in real-time from the kitchen to your front door.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-4">
          <div className="text-center sm:text-left space-y-1.5">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Browse by Cuisine</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Whatever you are craving, we've got you covered.</p>
          </div>
          <button 
            onClick={handleCTA}
            className="flex items-center text-sm font-bold text-orange-500 hover:text-orange-600 group"
          >
            <span>View All Cuisines</span>
            <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((c) => (
            <div
              key={c.name}
              onClick={handleCTA}
              className="bg-white dark:bg-gray-800 hover:bg-orange-50/30 dark:hover:bg-gray-750/30 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 text-center cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 group"
            >
              <span className="text-4xl block mb-3.5 transform group-hover:scale-110 transition-transform duration-200">
                {c.icon}
              </span>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">{c.name}</h3>
              <span className="text-[10px] font-semibold text-gray-400 mt-1 block uppercase tracking-wider">{c.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};
