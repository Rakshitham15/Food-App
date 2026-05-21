import React, { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [cartRestaurant, setCartRestaurant] = useState(() => {
    const saved = localStorage.getItem('cartRestaurant');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
    if (cart.length === 0) {
      setCartRestaurant(null);
      localStorage.removeItem('cartRestaurant');
    } else {
      localStorage.setItem('cartRestaurant', JSON.stringify(cartRestaurant));
    }
  }, [cart, cartRestaurant]);

  const addToCart = (item, restaurant) => {
    // If cart has items from another restaurant, confirm clearing
    if (cartRestaurant && cartRestaurant.id !== restaurant.id) {
      const confirmClear = window.confirm(
        `Your cart contains items from "${cartRestaurant.name}". Would you like to clear your cart and start a new order from "${restaurant.name}"?`
      );
      if (!confirmClear) return false;
      // Clear and set new item
      setCart([{ ...item, quantity: 1 }]);
      setCartRestaurant(restaurant);
      return true;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    
    if (!cartRestaurant) {
      setCartRestaurant(restaurant);
    }
    return true;
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === itemId ? { ...i, quantity } : i)));
  };

  const clearCart = () => {
    setCart([]);
    setCartRestaurant(null);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.quantity * Number(item.price), 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartRestaurant,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
