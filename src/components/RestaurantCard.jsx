import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock } from 'lucide-react';

export const RestaurantCard = ({ restaurant }) => {
  return (
    <div className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col border border-gray-100 dark:border-gray-700">
      {/* Image Wrap */}
      <div className="relative overflow-hidden aspect-[4/3] bg-gray-100">
        <img
          src={restaurant.image_path}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.onerror = null;
            // High-quality generic fallback
            e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600";
          }}
        />
        {/* Cuisine Tag */}
        <span className="absolute top-4 left-4 bg-orange-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm uppercase tracking-wider">
          {restaurant.cuisine}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-orange-500 transition-colors">
            {restaurant.name}
          </h3>
          
          {/* Metadata */}
          <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-300 mb-4">
            <div className="flex items-center bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-lg font-semibold text-xs">
              <Star className="w-3.5 h-3.5 fill-current mr-1" />
              {Number(restaurant.rating).toFixed(1)}
            </div>
            <div className="flex items-center text-gray-500 dark:text-gray-400 text-xs">
              <Clock className="w-3.5 h-3.5 mr-1" />
              {restaurant.delivery_time}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Link
          to={`/restaurant/${restaurant.id}/menu`}
          className="block w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors duration-200 text-sm shadow-sm"
        >
          View Menu
        </Link>
      </div>
    </div>
  );
};
