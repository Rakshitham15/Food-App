import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, MapPin, Phone, MessageSquare, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useCart } from '../context/CartContext';
import { api } from '../utils/api';

export const Checkout = ({ onCartToggle }) => {
  const { cart, cartRestaurant, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect to dashboard if cart is empty and not loading success
  useEffect(() => {
    if (cart.length === 0 && !loading) {
      navigate('/customer-dashboard');
    }
  }, [cart, navigate, loading]);

  if (cart.length === 0) return null;

  const deliveryFee = totalPrice >= 30 ? 0 : 2.99;
  const tax = totalPrice * 0.08; // 8% tax
  const grandTotal = totalPrice + deliveryFee + tax;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      setError('Delivery address is required.');
      return;
    }
    if (!phone.trim()) {
      setError('Contact phone number is required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderPayload = {
        restaurant_id: cartRestaurant.id,
        delivery_address: address.trim(),
        delivery_phone: phone.trim(),
        total_price: Number(grandTotal.toFixed(2)),
        items: cart.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          price: Number(item.price),
        })),
      };

      const newOrder = await api.post('/orders', orderPayload);

      // Success
      clearCart();
      alert('Order placed successfully! Redirecting to tracker...');
      navigate(`/order-status/${newOrder.id}`);
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar onCartToggle={onCartToggle} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        {/* Back Link */}
        <Link 
          to={cartRestaurant ? `/restaurant/${cartRestaurant.id}/menu` : '/customer-dashboard'} 
          className="inline-flex items-center space-x-2 text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-8 tracking-tight">
          Secure Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Checkout Form */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-950/40 text-red-650 dark:text-red-400 text-xs font-semibold px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              {/* Delivery Details Card */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-5">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-orange-500" />
                  <span>Delivery Address</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                      Address
                    </label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Street address, apartment or suite number, city, postal code"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                        <input
                          type="tel"
                          required
                          placeholder="e.g. +1 (555) 000-0000"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                        Special Instructions
                      </label>
                      <div className="relative">
                        <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Drop off instructions, gate code, etc."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment details (Mock) */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-orange-500" />
                  <span>Payment Method</span>
                </h3>
                <div className="flex items-center justify-between p-4 bg-orange-50/50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-950/40 rounded-2xl">
                  <div className="flex items-center space-x-3 text-orange-600 dark:text-orange-400">
                    <ShieldCheck className="w-5 h-5 fill-current" />
                    <div>
                      <p className="text-xs font-black uppercase tracking-wider">Cash on Delivery (COD)</p>
                      <p className="text-[10px] opacity-80 font-medium">Safe & contactless delivery payments</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-orange-500 uppercase tracking-widest bg-white dark:bg-gray-800 px-3 py-1.5 rounded-lg shadow-sm">
                    Selected
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-md hover:shadow-lg disabled:bg-orange-400 disabled:shadow-none flex items-center justify-center space-x-2 text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : (
                  <span>Place Order (${grandTotal.toFixed(2)})</span>
                )}
              </button>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              Order Summary
            </h3>
            
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
              Ordering from: <span className="text-orange-500">{cartRestaurant?.name}</span>
            </p>

            {/* Item list */}
            <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-60 overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item.id} className="py-3 flex justify-between items-center text-sm">
                  <div className="min-w-0 flex-grow pr-4">
                    <p className="font-bold text-gray-900 dark:text-white truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity} × ${Number(item.price).toFixed(2)}</p>
                  </div>
                  <span className="font-semibold text-gray-950 dark:text-white flex-shrink-0">
                    ${(item.quantity * Number(item.price)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-2.5">
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-950 dark:text-white">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                <span>Delivery Fee</span>
                {deliveryFee === 0 ? (
                  <span className="text-green-500 font-semibold">FREE</span>
                ) : (
                  <span className="font-semibold text-gray-950 dark:text-white">${deliveryFee.toFixed(2)}</span>
                )}
              </div>
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                <span>Estimated Taxes (8%)</span>
                <span className="font-semibold text-gray-950 dark:text-white">${tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-800 my-2 pt-2.5 flex justify-between text-base font-bold text-gray-900 dark:text-white">
                <span>Grand Total</span>
                <span className="text-lg text-orange-500">${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
