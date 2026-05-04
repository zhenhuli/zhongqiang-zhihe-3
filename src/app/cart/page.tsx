"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { CartItem } from "@/types";

export default function CartPage() {
  const router = useRouter();
  const { cartItems, updateQuantity, removeFromCart, totalPrice, totalItems, clearCart } = useCart();

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      return;
    }
    router.push("/checkout");
  };

  const handleQuantityChange = (item: CartItem, delta: number) => {
    const newQuantity = item.quantity + delta;
    updateQuantity(item.product.id, newQuantity, item.spec);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="sticky top-0 z-40 bg-white shadow-sm">
          <div className="flex items-center px-4 py-3">
            <div className="w-10"></div>
            <h1 className="flex-1 text-center font-medium text-lg">购物车</h1>
            <div className="w-10"></div>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <svg
            className="w-24 h-24 text-textLight mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <p className="text-textLight mb-6">购物车是空的</p>
          <button
            onClick={() => router.push("/")}
            className="px-8 py-3 bg-primary text-white rounded-full font-medium"
          >
            去逛逛
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-36">
      <div className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="flex items-center px-4 py-3">
          <div className="w-10"></div>
          <h1 className="flex-1 text-center font-medium text-lg">购物车</h1>
          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="text-sm text-textLight"
            >
              清空
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3">
        {cartItems.map((item, index) => (
          <div key={`${item.product.id}-${item.spec || 'default'}-${index}`} className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex gap-4">
              <div
                className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                onClick={() => router.push(`/product/${item.product.id}`)}
              >
                <Image
                  src={item.product.image}
                  alt={item.product.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3
                  className="text-sm font-medium text-text line-clamp-2 mb-1 cursor-pointer"
                  onClick={() => router.push(`/product/${item.product.id}`)}
                >
                  {item.product.name}
                </h3>
                {item.spec && (
                  <p className="text-xs text-textLight mb-1">
                    规格：{item.spec}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-primary">
                      ¥{item.product.price.toFixed(2)}
                    </span>
                    {item.product.originalPrice > item.product.price && (
                      <span className="text-xs text-textLight line-through ml-2">
                        ¥{item.product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleQuantityChange(item, -1)}
                      className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-lg font-medium hover:bg-gray-200"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(item, 1)}
                      className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-lg font-medium hover:bg-gray-200"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id, item.spec)}
                    className="text-textLight text-sm hover:text-primary transition-colors"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-border text-right">
              <span className="text-sm text-textLight">小计: </span>
              <span className="text-base font-bold text-primary">
                ¥{(item.product.price * item.quantity).toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-border z-50" style={{ maxWidth: "480px", margin: "0 auto" }}>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex-1">
            <div className="flex items-baseline gap-1">
              <span className="text-sm text-text">合计: </span>
              <span className="text-2xl font-bold text-primary">
                ¥{totalPrice.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-textLight mt-1">
              共 {totalItems} 件商品
            </p>
          </div>
          <button
            onClick={handleCheckout}
            disabled={cartItems.length === 0}
            className="px-8 py-3 bg-primary text-white rounded-full font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            去结算
          </button>
        </div>
      </div>
    </div>
  );
}
