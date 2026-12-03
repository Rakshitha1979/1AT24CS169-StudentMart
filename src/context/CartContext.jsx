import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const KEY = "studentmart-cart";

export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, qty = 1) => {
    const addQty = Math.max(1, Number(qty) || 1);
    if (!product?._id || Number(product.stock) < 1) {
      throw new Error("Product is out of stock.");
    }
    setCartItems((prev) => {
      const found = prev.find((item) => item._id === product._id);
      if (found) {
        const nextQty = Math.min(Number(product.stock), found.quantity + addQty);
        return prev.map((item) =>
          item._id === product._id ? { ...item, ...product, quantity: nextQty } : item
        );
      }
      return [...prev, { ...product, quantity: Math.min(Number(product.stock), addQty) }];
    });
  };

  const increaseQuantity = (id) =>
    setCartItems((prev) =>
      prev.map((item) =>
        item._id === id && item.quantity < Number(item.stock)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );

  const decreaseQuantity = (id) =>
    setCartItems((prev) =>
      prev
        .map((item) =>
          item._id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );

  const removeFromCart = (id) =>
    setCartItems((prev) => prev.filter((item) => item._id !== id));

  const clearCart = () => setCartItems([]);

  const cartCount = useMemo(
    () => cartItems.reduce((n, x) => n + x.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((n, x) => n + Number(x.price || 0) * x.quantity, 0),
    [cartItems]
  );

  const deliveryFee = useMemo(() => {
    if (cartItems.length === 0 || cartTotal <= 0) return 0;
    return cartTotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  }, [cartItems.length, cartTotal]);

  const finalTotal = useMemo(() => cartTotal + deliveryFee, [cartTotal, deliveryFee]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        deliveryFee,
        finalTotal,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
