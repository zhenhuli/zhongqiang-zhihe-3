"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Address } from "@/types";

interface FormData {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
}

const initialFormData: FormData = {
  name: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  detail: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, totalPrice, totalItems, clearCart } = useCart();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [showAddressForm, setShowAddressForm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "success" | "failed">("pending");
  const [orderId, setOrderId] = useState<string>("");

  useEffect(() => {
    const saved = localStorage.getItem("supermarket_addresses");
    if (saved) {
      try {
        const addresses: Address[] = JSON.parse(saved);
        setSavedAddresses(addresses);
        const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;
        setSelectedAddress(defaultAddress);
        if (defaultAddress) {
          setFormData({
            name: defaultAddress.name,
            phone: defaultAddress.phone,
            province: defaultAddress.province,
            city: defaultAddress.city,
            district: defaultAddress.district,
            detail: defaultAddress.detail,
          });
        }
      } catch (error) {
        console.error("解析地址失败:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (cartItems.length === 0) {
      router.push("/cart");
    }
  }, [cartItems, router]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectAddress = (address: Address) => {
    setSelectedAddress(address);
    setFormData({
      name: address.name,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      detail: address.detail,
    });
    setShowAddressForm(false);
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      alert("请输入收货人姓名");
      return false;
    }
    if (!formData.phone.trim()) {
      alert("请输入手机号");
      return false;
    }
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      alert("请输入正确的手机号");
      return false;
    }
    if (!formData.province.trim()) {
      alert("请输入省份");
      return false;
    }
    if (!formData.city.trim()) {
      alert("请输入城市");
      return false;
    }
    if (!formData.detail.trim()) {
      alert("请输入详细地址");
      return false;
    }
    return true;
  };

  const saveAddress = () => {
    if (!validateForm()) return;

    const newAddress: Address = {
      id: `ADDR${Date.now()}`,
      ...formData,
      isDefault: savedAddresses.length === 0,
    };

    const updatedAddresses = [...savedAddresses, newAddress];
    setSavedAddresses(updatedAddresses);
    setSelectedAddress(newAddress);
    localStorage.setItem("supermarket_addresses", JSON.stringify(updatedAddresses));
    setShowAddressForm(false);
  };

  const handleSubmitOrder = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const address: Address = {
        id: selectedAddress?.id || `ADDR${Date.now()}`,
        ...formData,
        isDefault: true,
      };

      const orderData = {
        cartItems,
        address,
        totalAmount: totalPrice,
        paymentMethod: "wechat",
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (data.code === 200) {
        setOrderId(data.data.orderId);
        setShowPaymentModal(true);
        setPaymentStatus("pending");
        startPaymentPolling(data.data.orderId);
      } else {
        alert(data.message || "订单创建失败");
      }
    } catch (error) {
      console.error("创建订单失败:", error);
      alert("订单创建失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const startPaymentPolling = (orderId: string) => {
    setTimeout(() => {
      setPaymentStatus("success");
      clearCart();
    }, 2000);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    router.push(`/order-success?orderId=${orderId}`);
  };

  const handleBack = () => {
    router.back();
  };

  const deliveryFee = totalPrice >= 30 ? 0 : 5;
  const finalTotal = totalPrice + deliveryFee;

  if (cartItems.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-36">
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
          <h1 className="flex-1 text-center font-medium text-lg">确认订单</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="bg-white mt-3 p-4">
        <h3 className="font-medium text-text mb-3">收货地址</h3>
        {!showAddressForm ? (
          <>
            {selectedAddress ? (
              <div
                className="cursor-pointer"
                onClick={() => setShowAddressForm(true)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{selectedAddress.name}</span>
                      <span className="text-text">{selectedAddress.phone}</span>
                      {selectedAddress.isDefault && (
                        <span className="text-xs text-primary bg-primary bg-opacity-10 px-2 py-0.5 rounded">
                          默认
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-textLight">
                      {selectedAddress.province} {selectedAddress.city} {selectedAddress.district} {selectedAddress.detail}
                    </p>
                  </div>
                  <svg
                    className="w-5 h-5 text-textLight"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddressForm(true)}
                className="w-full py-4 border-2 border-dashed border-border rounded-lg text-textLight"
              >
                + 添加收货地址
              </button>
            )}
            {savedAddresses.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border">
                <h4 className="text-sm text-textLight mb-2">其他地址</h4>
                <div className="space-y-2">
                  {savedAddresses
                    .filter((a) => a.id !== selectedAddress?.id)
                    .slice(0, 2)
                    .map((address) => (
                      <button
                        key={address.id}
                        onClick={() => handleSelectAddress(address)}
                        className="w-full text-left p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{address.name}</span>
                          <span className="text-sm text-text">{address.phone}</span>
                        </div>
                        <p className="text-xs text-textLight">
                          {address.province} {address.city} {address.district} {address.detail}
                        </p>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-textLight mb-1">收货人 *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="请输入收货人姓名"
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm text-textLight mb-1">手机号 *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="请输入手机号"
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-sm text-textLight mb-1">省份 *</label>
                <input
                  type="text"
                  value={formData.province}
                  onChange={(e) => handleInputChange("province", e.target.value)}
                  placeholder="省份"
                  className="w-full px-3 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-textLight mb-1">城市 *</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  placeholder="城市"
                  className="w-full px-3 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-textLight mb-1">区县</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => handleInputChange("district", e.target.value)}
                  placeholder="区县"
                  className="w-full px-3 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-textLight mb-1">详细地址 *</label>
              <textarea
                value={formData.detail}
                onChange={(e) => handleInputChange("detail", e.target.value)}
                placeholder="请输入详细地址，如街道、门牌号等"
                rows={2}
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50 resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAddressForm(false)}
                className="flex-1 py-3 border border-border rounded-lg text-text"
              >
                取消
              </button>
              <button
                onClick={saveAddress}
                className="flex-1 py-3 bg-primary text-white rounded-lg"
              >
                保存地址
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white mt-3 p-4">
        <h3 className="font-medium text-text mb-3">商品清单</h3>
        <div className="space-y-3">
          {cartItems.map((item, index) => (
            <div key={`${item.product.id}-${item.spec || 'default'}-${index}`} className="flex gap-3">
              <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                <Image
                  src={item.product.image}
                  alt={item.product.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-text line-clamp-2">
                  {item.product.name}
                </h4>
                {item.spec && (
                  <p className="text-xs text-textLight mt-1">
                    规格：{item.spec}
                  </p>
                )}
                <div className="flex items-center justify-between mt-2">
                  <span className="text-primary font-bold">
                    ¥{item.product.price.toFixed(2)}
                  </span>
                  <span className="text-textLight text-sm">x {item.quantity}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white mt-3 p-4">
        <h3 className="font-medium text-text mb-3">支付方式</h3>
        <div className="flex items-center gap-3 p-3 bg-primary bg-opacity-5 rounded-lg border-2 border-primary">
          <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-lg">微</span>
          </div>
          <div className="flex-1">
            <p className="font-medium">微信支付</p>
            <p className="text-xs text-textLight">推荐使用</p>
          </div>
          <svg
            className="w-5 h-5 text-primary"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        </div>
      </div>

      <div className="bg-white mt-3 p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-textLight">商品金额</span>
            <span className="text-text">¥{totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-textLight">配送费</span>
            <span className={deliveryFee === 0 ? "text-green-500" : "text-text"}>
              {deliveryFee === 0 ? "免运费" : `¥${deliveryFee.toFixed(2)}`}
            </span>
          </div>
          {deliveryFee > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-primary">
                再购 ¥{(30 - totalPrice).toFixed(2)} 即可免运费
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50" style={{ maxWidth: "480px", margin: "0 auto" }}>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex-1">
            <div className="flex items-baseline gap-1">
              <span className="text-sm text-text">实付: </span>
              <span className="text-2xl font-bold text-primary">
                ¥{finalTotal.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-textLight mt-1">
              共 {totalItems} 件商品
            </p>
          </div>
          <button
            onClick={handleSubmitOrder}
            disabled={loading}
            className="px-8 py-3 bg-primary text-white rounded-full font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "提交中..." : "提交订单"}
          </button>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden">
            <div className="p-6 text-center">
              {paymentStatus === "pending" && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                  <h3 className="text-lg font-medium mb-2">等待支付</h3>
                  <p className="text-textLight text-sm mb-4">
                    请在微信中完成支付
                  </p>
                  <p className="text-2xl font-bold text-primary mb-4">
                    ¥{finalTotal.toFixed(2)}
                  </p>
                  <p className="text-xs text-textLight">
                    订单号: {orderId}
                  </p>
                </>
              )}

              {paymentStatus === "success" && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium mb-2">支付成功</h3>
                  <p className="text-textLight text-sm mb-4">
                    您的订单已支付成功
                  </p>
                  <p className="text-2xl font-bold text-primary mb-6">
                    ¥{finalTotal.toFixed(2)}
                  </p>
                  <button
                    onClick={handlePaymentSuccess}
                    className="w-full py-3 bg-primary text-white rounded-full font-medium"
                  >
                    完成
                  </button>
                </>
              )}

              {paymentStatus === "failed" && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium mb-2">支付失败</h3>
                  <p className="text-textLight text-sm mb-6">
                    支付未成功，请重试
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowPaymentModal(false)}
                      className="flex-1 py-3 border border-border rounded-lg text-text"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleSubmitOrder}
                      className="flex-1 py-3 bg-primary text-white rounded-lg"
                    >
                      重新支付
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
