import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!user || user.role === "admin") {
      setWishlistItems([]);
      return [];
    }
    try {
      setWishlistLoading(true);
      const { data } = await api.get("/wishlist");
      const items = Array.isArray(data?.items) ? data.items : [];
      setWishlistItems(items);
      return items;
    } catch {
      setWishlistItems([]);
      return [];
    } finally {
      setWishlistLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = useCallback(
    (productId) => wishlistItems.some((item) => item._id === productId),
    [wishlistItems]
  );

  const toggleWishlist = async (product) => {
    if (!product?._id) return;
    const { data } = await api.post(`/wishlist/toggle/${product._id}`);
    setWishlistItems(Array.isArray(data?.items) ? data.items : []);
    return data?.wishlisted;
  };

  const removeFromWishlist = async (productId) => {
    const { data } = await api.delete(`/wishlist/${productId}`);
    setWishlistItems(Array.isArray(data?.items) ? data.items : []);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        wishlistLoading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist must be used inside WishlistProvider");
  return value;
}
