"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function OrderSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState<string>("");

  useEffect(() => {
    const id = searchParams.get("orderId");
    if (id) {
      setOrderId(id);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="flex items-center px-4 py-3">
          <div className="w-10"></div>
          <h1 className="flex-1 text-center font-medium text-lg">订单提交成功</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
          <svg
            className="w-10 h-10 text-green-500"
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

        <h2 className="text-xl font-medium text-text mb-2">支付成功</h2>
        <p className="text-textLight mb-6">您的订单已支付成功</p>

        {orderId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-8">
            <p className="text-sm text-textLight">订单号</p>
            <p className="text-base font-medium text-text">{orderId}</p>
          </div>
        )}

        <div className="w-full max-w-xs space-y-3">
          <button
            onClick={() => router.push("/")}
            className="w-full py-3 bg-primary text-white rounded-full font-medium"
          >
            继续购物
          </button>
          <button
            onClick={() => router.push("/profile")}
            className="w-full py-3 border border-border rounded-full font-medium text-text"
          >
            查看订单
          </button>
        </div>
      </div>
    </div>
  );
}
