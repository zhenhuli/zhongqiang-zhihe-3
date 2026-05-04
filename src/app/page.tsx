"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Category, Product } from "@/types";

export default function Home() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("1");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState<string>("");
  
  const [showSpecModal, setShowSpecModal] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalSelectedSpec, setModalSelectedSpec] = useState<string>("");
  const [modalQuantity, setModalQuantity] = useState<number>(1);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchKeyword, currentPage]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      if (data.code === 200) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error("获取分类失败:", error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        pageSize: "10",
      });

      if (selectedCategory && selectedCategory !== "1") {
        params.append("categoryId", selectedCategory);
      }

      if (searchKeyword) {
        params.append("keyword", searchKeyword);
      }

      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();
      if (data.code === 200) {
        setProducts(data.data.list);
        setTotalPages(data.data.totalPages);
      }
    } catch (error) {
      console.error("获取商品失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setSearchKeyword(searchInput);
    setCurrentPage(1);
  };

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1);
    setSearchKeyword("");
    setSearchInput("");
  };

  const handleAddToCart = (product: Product) => {
    if (product.specs.length > 0) {
      setSelectedProduct(product);
      setModalSelectedSpec(product.specs[0]);
      setModalQuantity(1);
      setShowSpecModal(true);
    } else {
      addToCart(product, 1);
    }
  };

  const handleConfirmAddToCart = () => {
    if (!selectedProduct) return;
    addToCart(selectedProduct, modalQuantity, modalSelectedSpec || undefined);
    setShowSpecModal(false);
    setSelectedProduct(null);
  };

  const handleProductClick = (productId: string) => {
    router.push(`/product/${productId}`);
  };

  const handleCheckout = () => {
    router.push("/cart");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="搜索商品..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="w-full px-4 py-2 pl-10 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
              />
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-textLight"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-primary text-white rounded-full text-sm font-medium"
            >
              搜索
            </button>
          </div>
        </div>

        <div className="px-4 pb-3 overflow-x-auto">
          <div className="flex gap-3 min-w-max">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all ${
                  selectedCategory === category.id
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-text hover:bg-gray-200"
                }`}
              >
                <span className="text-lg">{category.icon}</span>
                <span className="text-xs whitespace-nowrap">{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4">
        {searchKeyword && (
          <div className="mb-4 text-sm text-textLight">
            搜索 "<span className="text-text font-medium">{searchKeyword}</span>" 的结果
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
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
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
            <p className="text-textLight">暂无商品</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleProductClick(product.id)}
              >
                <div className="relative aspect-square bg-gray-100">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  {product.tags.length > 0 && (
                    <div className="absolute top-2 left-2 flex gap-1">
                      {product.tags.slice(0, 2).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 bg-primary text-white text-xs rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-medium text-text line-clamp-2 mb-2">
                    {product.name}
                  </h3>
                  {product.specs.length > 0 && (
                    <p className="text-xs text-textLight mb-2">
                      已选：{product.specs[0]}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-primary">
                        ¥{product.price.toFixed(2)}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-xs text-textLight line-through">
                          ¥{product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      className="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-white hover:bg-opacity-90 transition-colors"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </button>
                  </div>
                  <div className="mt-1 text-xs text-textLight">
                    已售 {product.sales}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {products.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-white rounded border border-border text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              上一页
            </button>
            <span className="text-sm text-text">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-white rounded border border-border text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              下一页
            </button>
          </div>
        )}
      </div>

      {showSpecModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setShowSpecModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-t-2xl max-h-[80vh] flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 pb-20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-text">选择规格</h3>
                <button
                  onClick={() => setShowSpecModal(false)}
                  className="p-1 rounded-full hover:bg-gray-100"
                >
                  <svg className="w-6 h-6 text-textLight" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex gap-4 mb-6">
                <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-text line-clamp-2 mb-1">
                    {selectedProduct.name}
                  </h4>
                  <p className="text-lg font-bold text-primary">
                    ¥{selectedProduct.price.toFixed(2)}
                  </p>
                  <p className="text-xs text-textLight mt-1">
                    库存：{selectedProduct.stock}
                  </p>
                </div>
              </div>

              {selectedProduct.specs.length > 0 && (
                <div className="mb-6">
                  <h5 className="text-sm font-medium text-text mb-3">规格</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.specs.map((spec, index) => (
                      <button
                        key={index}
                        onClick={() => setModalSelectedSpec(spec)}
                        className={`px-4 py-2 rounded-full text-sm transition-all ${
                          modalSelectedSpec === spec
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

              <div className="mb-6">
                <h5 className="text-sm font-medium text-text mb-3">数量</h5>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setModalQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-xl font-medium hover:bg-gray-200"
                  >
                    -
                  </button>
                  <span className="text-xl font-medium w-12 text-center">{modalQuantity}</span>
                  <button
                    onClick={() => setModalQuantity((q) => Math.min(selectedProduct.stock, q + 1))}
                    className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-xl font-medium hover:bg-gray-200"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-border">
              <button
                onClick={handleConfirmAddToCart}
                className="w-full py-3 bg-primary text-white rounded-full font-medium hover:bg-opacity-90 transition-colors"
              >
                加入购物车
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
