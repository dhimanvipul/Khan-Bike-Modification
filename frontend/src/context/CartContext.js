import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('kbm_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('kbm_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cartItems]);

  const addToCart = (product, selectedOption = 'without_fitting', quantity = 1, bikeDetails = {}) => {
    setCartItems(prev => {
      // An item in the cart is uniquely keyed by productId + selectedOption
      const existingIndex = prev.findIndex(
        item => item.productId === product._id && item.selectedOption === selectedOption
      );

      const price = product.withoutFittingPrice;
      const deliveryCharges = Math.max(0, Number(product.deliveryCharges) || 0);

      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(newQty, product.stock || 99),
          unitPrice: price,
          deliveryCharges,
          bikeBrand: bikeDetails.brand || updated[existingIndex].bikeBrand,
          bikeModel: bikeDetails.model || updated[existingIndex].bikeModel
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product._id,
            name: product.name,
            slug: product.slug,
            image: product.images && product.images.length > 0 ? product.images[0] : '',
            selectedOption,
            unitPrice: price,
            deliveryCharges,
            withoutFittingPrice: product.withoutFittingPrice,
            withFittingPrice: product.withFittingPrice,
            fittingAvailable: product.fittingAvailable !== false,
            stock: product.stock,
            quantity: Math.min(quantity, product.stock || 99),
            bikeBrand: bikeDetails.brand || '',
            bikeModel: bikeDetails.model || ''
          }
        ];
      }
    });
  };

  /** Sync live selling prices & per-product delivery charges from backend catalogue */
  const syncCartWithCatalogue = useCallback(async () => {
    try {
      const res = await api.get('/products?limit=100');
      if (!res.success || !Array.isArray(res.products)) return;

      const byId = new Map(res.products.map((p) => [p._id, p]));
      setCartItems((prev) => {
        let changed = false;
        const next = prev.map((item) => {
          const fresh = byId.get(item.productId);
          if (!fresh) return item;
          const freshDelivery = Math.max(0, Number(fresh.deliveryCharges) || 0);
          const freshPrice = Number(fresh.withoutFittingPrice) || item.unitPrice;
          if (
            item.deliveryCharges !== freshDelivery ||
            item.unitPrice !== freshPrice ||
            item.stock !== fresh.stock
          ) {
            changed = true;
            return {
              ...item,
              deliveryCharges: freshDelivery,
              unitPrice: freshPrice,
              withoutFittingPrice: freshPrice,
              stock: fresh.stock
            };
          }
          return item;
        });
        return changed ? next : prev;
      });
    } catch (err) {
      console.error('Failed to sync cart products', err);
    }
  }, []);

  const updateQuantity = (productId, selectedOption, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, selectedOption);
      return;
    }

    setCartItems(prev =>
      prev.map(item => {
        if (item.productId === productId && item.selectedOption === selectedOption) {
          return {
            ...item,
            quantity: Math.min(newQuantity, item.stock || 99)
          };
        }
        return item;
      })
    );
  };

  const switchOption = (productId, currentOption, newOption) => {
    setCartItems(prev => {
      const itemToSwitch = prev.find(
        i => i.productId === productId && i.selectedOption === currentOption
      );
      if (!itemToSwitch) return prev;

      // Filter out current item
      const remaining = prev.filter(
        i => !(i.productId === productId && i.selectedOption === currentOption)
      );

      const newPrice = newOption === 'with_fitting'
        ? itemToSwitch.withFittingPrice
        : itemToSwitch.withoutFittingPrice;

      // Check if item with newOption already exists
      const existingNewOptionIndex = remaining.findIndex(
        i => i.productId === productId && i.selectedOption === newOption
      );

      if (existingNewOptionIndex > -1) {
        remaining[existingNewOptionIndex].quantity += itemToSwitch.quantity;
        return remaining;
      } else {
        return [
          ...remaining,
          {
            ...itemToSwitch,
            selectedOption: newOption,
            unitPrice: newPrice
          }
        ];
      }
    });
  };

  const removeFromCart = (productId, selectedOption) => {
    setCartItems(prev =>
      prev.filter(
        item => !(item.productId === productId && item.selectedOption === selectedOption)
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('kbm_cart');
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalDeliveryCharges = cartItems.reduce(
    (sum, item) => sum + Math.max(0, Number(item.deliveryCharges) || 0) * item.quantity,
    0
  );
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        switchOption,
        removeFromCart,
        clearCart,
        syncCartWithCatalogue,
        subtotal,
        totalDeliveryCharges,
        totalCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
