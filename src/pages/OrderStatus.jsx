import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, MapPin, Phone, ShieldCheck, ClipboardList, Loader2, ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { api } from '../utils/api';

export const OrderStatus = ({ onCartToggle }) => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const steps = ['Pending', 'Preparing', 'Delivering', 'Delivered'];
  
  useEffect(() => {
    let intervalId;

    const fetchOrderDetails = async (initial = false) => {
      try {
        if (initial) setLoading(true);
        const orderData = await api.get(`/orders/${orderId}`);
        setOrder(orderData);

        // Fetch restaurant details for metadata
        const restaurants = await api.get('/restaurants');
        const activeRest = restaurants.find((r) => r.id === orderData.restaurant_id);
        setRestaurant(activeRest);
      } catch (err) {
        setError(err.message || 'Failed to fetch order status.');
      } finally {
        if (initial) setLoading(false);
      }
    };

    fetchOrderDetails(true);

    // Poll the API every 5 seconds for status updates
    intervalId = setInterval(() => {
      fetchOrderDetails(false);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
        <Navbar onCartToggle={onCartToggle} />
        <div className="flex-grow flex flex-col items-center justify-center space-y-3 py-24">
          <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Retrieving order tracking info...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
        <Navbar onCartToggle={onCartToggle} />
        <div className="flex-grow max-w-2xl mx-auto px-4 py-16 text-center w-full">
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-950/40 text-red-650 dark:text-red-400 p-6 rounded-2xl">
            <p className="font-bold mb-2">Tracking Failed</p>
            <p>{error || 'Order data is unavailable.'}</p>
          </div>
          <Link to="/customer-dashboard" className="inline-block mt-6 text-sm font-bold text-orange-500 hover:underline">
            Go back to Dashboard
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const currentStepIndex = steps.indexOf(order.status);
  
  // Calculate remaining minutes based on status
  const getRemainingTime = () => {
    switch (order.status) {
      case 'Pending': return '25-30 mins';
      case 'Preparing': return '15-20 mins';
      case 'Delivering': return '5-10 mins';
      case 'Delivered': return 'Arrived!';
      default: return '25-30 mins';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar onCartToggle={onCartToggle} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-150 dark:border-gray-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Order Tracker
            </h1>
            <p className="text-xs text-gray-500 font-semibold mt-1">
              Order ID: #{order.id} • Placed {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </p>
          </div>
          <Link 
            to="/customer-dashboard" 
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-orange-500 hover:text-orange-600"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
        </div>

        {/* Live Tracker Summary Card */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-8 border border-gray-150 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Estimated Delivery</p>
            <h2 className="text-3xl font-black text-orange-500">{getRemainingTime()}</h2>
            <p className="text-xs text-gray-500">
              Delivering from: <span className="font-semibold text-gray-750 dark:text-white">{restaurant?.name || 'Local Bistro'}</span>
            </p>
          </div>

          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 text-orange-500 rounded-2xl animate-pulse">
            <Clock className="w-10 h-10" />
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-8 border border-gray-150 dark:border-gray-800 shadow-sm space-y-8">
          <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider border-b border-gray-100 dark:border-gray-800 pb-3">
            Delivery Status
          </h3>

          <div className="relative">
            {/* Background Line */}
            <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-0.5 sm:-ml-0.5 bg-gray-200 dark:bg-gray-800" />

            <div className="space-y-8 sm:space-y-0 sm:grid sm:grid-cols-4 gap-4 relative">
              {steps.map((step, idx) => {
                const isCompleted = idx <= currentStepIndex;
                const isActive = idx === currentStepIndex;

                return (
                  <div key={step} className="flex sm:flex-col items-center text-left sm:text-center relative">
                    {/* Circle Indicator */}
                    <div 
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm z-10 transition-colors duration-500 ${
                        isCompleted 
                          ? 'bg-orange-500 text-white' 
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                      } ${isActive ? 'ring-4 ring-orange-100 dark:ring-orange-950/40' : ''}`}
                    >
                      {idx + 1}
                    </div>

                    {/* Step Label */}
                    <div className="ml-4 sm:ml-0 sm:mt-3 text-sm">
                      <p className={`font-bold transition-colors duration-550 ${
                        isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-400'
                      }`}>
                        {step === 'Pending' ? 'Placed' : step}
                      </p>
                      <p className="text-[10px] text-gray-500 font-semibold uppercase mt-0.5 tracking-wider">
                        {isActive ? 'In Progress' : isCompleted ? 'Completed' : 'Waiting'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Address and Details Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-150 dark:border-gray-850 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5 border-b border-gray-100 dark:border-gray-800 pb-2">
              <MapPin className="w-3.5 h-3.5 text-orange-500" />
              <span>Delivery Details</span>
            </h4>
            <div className="text-sm space-y-2.5">
              <p className="text-gray-700 dark:text-gray-300 font-medium leading-relaxed">{order.delivery_address}</p>
              <div className="flex items-center space-x-2 text-xs font-bold text-gray-500 mt-2">
                <Phone className="w-3.5 h-3.5" />
                <span>{order.delivery_phone}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-150 dark:border-gray-850 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5 border-b border-gray-100 dark:border-gray-800 pb-2">
              <ClipboardList className="w-3.5 h-3.5 text-orange-500" />
              <span>Order Invoice</span>
            </h4>
            <div className="text-sm space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Items Subtotal</span>
                <span>${(order.total_price * 0.88).toFixed(2)}</span> {/* Rough subtotal */}
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Delivery & Tax</span>
                <span>${(order.total_price * 0.12).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-2 flex justify-between font-bold text-gray-900 dark:text-white">
                <span>Grand Total</span>
                <span className="text-orange-500">${Number(order.total_price).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
};
