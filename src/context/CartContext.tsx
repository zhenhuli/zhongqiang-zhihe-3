"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { CartItem, Product } from "@/types";

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number, spec?: string) => void;
  removeFromCart: (productId: string, spec?: string) => void;
  updateQuantity: (productId: string, quantity: number, spec?: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem("supermarket_cart");
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error("Failed to parse cart from localStorage:", error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("supermarket_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const findCartItem = (productId: string, spec?: string): CartItem | undefined => {
    return cartItems.find((item) => {
      const productMatch = item.product.id === productId;
      const specMatch = spec ? item.spec === spec : !item.spec;
      return productMatch && specMatch;
    });
  };

  const addToCart = (product: Product, quantity: number = 1, spec?: string) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => {
        const productMatch = item.product.id === product.id;
        const specMatch = spec ? item.spec === spec : !item.spec;
        return productMatch && specMatch;
      });

      if (existingItem) {
        return prevItems.map((item) => {
          const productMatch = item.product.id === product.id;
          const specMatch = spec ? item.spec === spec : !item.spec;
          return productMatch && specMatch
            ? { ...item, quantity: item.quantity + quantity }
            : item;
        });
      } else {
        return [...prevItems, { product, quantity, spec }];
      }
    });
  };

  const removeFromCart = (productId: string, spec?: string) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => {
        const productMatch = item.product.id === productId;
        const specMatch = spec ? item.spec === spec : !item.spec;
        return !(productMatch && specMatch);
      })
    );
  };

  const updateQuantity = (productId: string, quantity: number, spec?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, spec);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        const productMatch = item.product.id === productId;
        const specMatch = spec ? item.spec === spec : !item.spec;
        return productMatch && specMatch ? { ...item, quantity } : item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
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

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
