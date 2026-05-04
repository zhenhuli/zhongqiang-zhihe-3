import { NextResponse } from "next/server";
import { ApiResponse } from "@/types";

let orders: any[] = [];
let orderIdCounter = 1;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cartItems, address, totalAmount, paymentMethod } = body;

    if (!cartItems || cartItems.length === 0) {
      const response: ApiResponse<null> = {
        code: 400,
        message: "购物车为空",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    if (!address) {
      const response: ApiResponse<null> = {
        code: 400,
        message: "请填写收货地址",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const orderId = `ORD${Date.now()}${String(orderIdCounter++).padStart(4, "0")}`;
    const order = {
      id: orderId,
      cartItems,
      address,
      totalAmount,
      paymentMethod: paymentMethod || "wechat",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    orders.push(order);

    const response: ApiResponse<{ orderId: string; paymentUrl?: string }> = {
      code: 200,
      message: "订单创建成功",
      data: {
        orderId,
        paymentUrl: `weixin://wxpay/bizpayurl?pr=${orderId}`,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      code: 500,
      message: "创建订单失败",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");

    if (orderId) {
      const order = orders.find((o) => o.id === orderId);
      if (!order) {
        const response: ApiResponse<null> = {
          code: 404,
          message: "订单不存在",
          data: null,
        };
        return NextResponse.json(response, { status: 404 });
      }
      const response: ApiResponse<typeof order> = {
        code: 200,
        message: "获取订单详情成功",
        data: order,
      };
      return NextResponse.json(response);
    }

    const response: ApiResponse<typeof orders> = {
      code: 200,
      message: "获取订单列表成功",
      data: orders,
    };
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      code: 500,
      message: "获取订单失败",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
