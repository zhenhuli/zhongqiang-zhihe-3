"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Product } from "@/types";

interface ProductPageProps {
  params: {
    id: string;
  };
}

export default function ProductPage({ params }: ProductPageProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedSpec, setSelectedSpec] = useState<string>("");

  useEffect(() => {
    fetchProduct();
  }, [params.id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/${params.id}`);
      const data = await response.json();
      if (data.code === 200) {
        setProduct(data.data);
        if (data.data.specs.length > 0) {
          setSelectedSpec(data.data.specs[0]);
        }
      }
    } catch (error) {
      console.error("获取商品详情失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, selectedSpec || undefined);
    router.push("/cart");
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity, selectedSpec || undefined);
    router.push("/cart");
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <svg
          className="w-16 h-16 text-textLight mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="text-textLight mb-4">商品不存在</p>
        <button
          onClick={() => router.push("/")}
          className="px-6 py-2 bg-primary text-white rounded-full"
        >
          返回首页
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="flex items-center px-4 py-3">
          <button
            onClick={handleBack}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <h1 className="flex-1 text-center font-medium">商品详情</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="relative aspect-square bg-white">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover"
          unoptimized
        />
        {product.tags.length > 0 && (
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {product.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-primary text-white text-sm rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-4">
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-2xl font-bold text-primary">
            ¥{product.price.toFixed(2)}
          </span>
          {product.originalPrice > product.price && (
            <>
              <span className="text-sm text-textLight line-through">
                ¥{product.originalPrice.toFixed(2)}
              </span>
              <span className="text-xs text-primary bg-primary bg-opacity-10 px-2 py-0.5 rounded">
                {Math.round(
                  ((product.originalPrice - product.price) / product.originalPrice) * 100
                )}% OFF
              </span>
            </>
          )}
        </div>

        <h2 className="text-lg font-medium text-text mb-2">{product.name}</h2>

        <div className="flex items-center gap-4 text-sm text-textLight">
          <span>销量 {product.sales}</span>
          <span>库存 {product.stock}</span>
          <span>规格 {product.unit}</span>
        </div>
      </div>

      {product.specs.length > 0 && (
        <div className="bg-white mt-3 p-4">
          <h3 className="font-medium text-text mb-3">选择规格</h3>
          <div className="flex flex-wrap gap-2">
            {product.specs.map((spec, index) => (
              <button
                key={index}
                onClick={() => setSelectedSpec(spec)}
                className={`px-4 py-2 rounded-full text-sm transition-all ${
                  selectedSpec === spec
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-text hover:bg-gray-200"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white mt-3 p-4">
        <h3 className="font-medium text-text mb-3">购买数量</h3>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-xl font-medium hover:bg-gray-200"
          >
            -
          </button>
          <span className="text-xl font-medium w-12 text-center">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-xl font-medium hover:bg-gray-200"
          >
            +
          </button>
        </div>
      </div>

      <div className="bg-white mt-3 p-4">
        <h3 className="font-medium text-text mb-3">商品详情</h3>
        <p className="text-textLight text-sm leading-relaxed">
          {product.description}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-textLight mb-1">分类</p>
            <p className="text-sm font-medium">{product.categoryName}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-textLight mb-1">单位</p>
            <p className="text-sm font-medium">{product.unit}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-textLight mb-1">库存</p>
            <p className="text-sm font-medium">{product.stock} {product.unit}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-textLight mb-1">已售</p>
            <p className="text-sm font-medium">{product.sales}</p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50" style={{ maxWidth: "480px", margin: "0 auto" }}>
        <div className="flex items-center p-3 gap-3">
          <button
            onClick={() => router.push("/cart")}
            className="flex flex-col items-center px-3 py-1 relative"
          >
            <svg
              className="w-6 h-6 text-textLight"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span className="text-xs text-textLight mt-1">购物车</span>
          </button>
          <button
            onClick={handleAddToCart}
            className="flex-1 py-3 bg-primary bg-opacity-20 text-primary rounded-full font-medium"
          >
            加入购物车
          </button>
          <button
            onClick={handleBuyNow}
            className="flex-1 py-3 bg-primary text-white rounded-full font-medium"
          >
            立即购买
          </button>
        </div>
      </div>
    </div>
  );
}
