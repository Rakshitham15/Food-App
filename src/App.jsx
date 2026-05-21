import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/CartDrawer';
import { ProtectedRoute } from './components/ProtectedRoute';

// Import Pages
import { LandingPage } from './pages/LandingPage';
import { Register } from './pages/Register';
import { Login } from './pages/Login';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { RestaurantDashboard } from './pages/RestaurantDashboard';
import { Menu } from './pages/Menu';
import { Checkout } from './pages/Checkout';
import { OrderStatus } from './pages/OrderStatus';

function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  const toggleCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  return (
    <CartProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage onCartToggle={toggleCart} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* Customer Protected Routes */}
            <Route
              path="/customer-dashboard"
              element={
                <ProtectedRoute allowedRole="customer">
                  <CustomerDashboard onCartToggle={toggleCart} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant/:restaurantId/menu"
              element={
                <ProtectedRoute allowedRole="customer">
                  <Menu onCartToggle={toggleCart} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute allowedRole="customer">
                  <Checkout onCartToggle={toggleCart} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/order-status/:orderId"
              element={
                <ProtectedRoute allowedRole="customer">
                  <OrderStatus onCartToggle={toggleCart} />
                </ProtectedRoute>
              }
            />

            {/* Restaurant Protected Routes */}
            <Route
              path="/restaurant-dashboard"
              element={
                <ProtectedRoute allowedRole="restaurant">
                  <RestaurantDashboard onCartToggle={toggleCart} />
                </ProtectedRoute>
              }
            />

            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Global Cart Drawer Overlay */}
          <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
