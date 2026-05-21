import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, Loader2, ArrowLeft, Plus } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useCart } from '../context/CartContext';
import { api } from '../utils/api';

export const Menu = ({ onCartToggle }) => {
  const { restaurantId } = useParams();
  const { addToCart } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchMenuDetails = async () => {
      try {
        setLoading(true);
        // Fetch all restaurants to find the details of the active one
        const restaurants = await api.get('/restaurants');
        const activeRest = restaurants.find((r) => r.id === Number(restaurantId));
        
        if (!activeRest) {
          throw new Error('Restaurant not found.');
        }
        setRestaurant(activeRest);

        // Fetch menu items
        const menu = await api.get(`/restaurants/${restaurantId}/menu`);
        setMenuItems(menu);
      } catch (err) {
        setError(err.message || 'Failed to load restaurant details.');
      } finally {
        setLoading(false);
      }
    };

    fetchMenuDetails();
  }, [restaurantId]);

  const handleAddToCart = (item) => {
    const success = addToCart(item, restaurant);
    if (success) {
      setSuccessMessage(`Added "${item.name}" to cart!`);
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar onCartToggle={onCartToggle} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        {/* Back Link */}
        <Link 
          to="/customer-dashboard" 
          className="inline-flex items-center space-x-2 text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Restaurants</span>
        </Link>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Loading delicious menu...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-950/40 text-red-650 dark:text-red-400 px-6 py-5 rounded-2xl max-w-2xl mx-auto text-sm text-center">
            {error}
          </div>
        ) : (
          <div className="space-y-10">
            {/* Success toast notification */}
            {successMessage && (
              <div className="fixed bottom-5 right-5 z-50 bg-green-500 text-white font-bold px-5 py-3.5 rounded-2xl shadow-xl transition-all flex items-center space-x-2 animate-bounce">
                <span>🛒</span>
                <span>{successMessage}</span>
              </div>
            )}

            {/* Restaurant Banner Card */}
            <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-md p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-full sm:w-44 h-44 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
                <img 
                  src={restaurant.image_path} 
                  alt={restaurant.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400";
                  }}
                />
              </div>

              <div className="flex-grow text-center sm:text-left space-y-4">
                <div>
                  <span className="bg-orange-100 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                    {restaurant.cuisine}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mt-2 leading-tight">
                    {restaurant.name}
                  </h1>
                </div>

                <div className="flex items-center justify-center sm:justify-start space-x-6 text-sm text-gray-600 dark:text-gray-400 font-semibold">
                  <span className="flex items-center text-amber-500 bg-amber-50 dark:bg-amber-950/20 px-2.5 py-1 rounded-lg text-xs">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    {Number(restaurant.rating).toFixed(1)} Rating
                  </span>
                  <span className="flex items-center text-gray-500 text-xs">
                    <Clock className="w-3.5 h-3.5 mr-1 text-orange-500" />
                    {restaurant.delivery_time} Delivery
                  </span>
                </div>
              </div>
            </div>

            {/* Menu Items Grid */}
            <div>
              <h2 className="text-xl font-black text-gray-900 dark:text-white tracking-tight mb-6">
                Popular Dishes
              </h2>

              {menuItems.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">No menu items found. Please check back later!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {menuItems.map((item) => (
                    <div 
                      key={item.id} 
                      className="bg-white dark:bg-gray-900 rounded-3xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow flex space-x-4 items-center justify-between"
                    >
                      {/* Dish details */}
                      <div className="flex-grow min-w-0 pr-4 space-y-2">
                        <div>
                          <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <span className="text-base font-black text-orange-500 block">
                          ${Number(item.price).toFixed(2)}
                        </span>
                      </div>

                      {/* Add Button & mini Image */}
                      <div className="flex-shrink-0 flex items-center space-x-4">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100">
                          <img 
                            src={item.image_path} 
                            alt={item.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150";
                            }}
                          />
                        </div>
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="p-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center"
                          title="Add to Cart"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
