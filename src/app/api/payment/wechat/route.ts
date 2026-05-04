import { NextResponse } from "next/server";
import { ApiResponse } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, totalAmount } = body;

    if (!orderId) {
      const response: ApiResponse<null> = {
        code: 400,
        message: "订单号不能为空",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const prepayId = `prepay_${Date.now()}`;
    const timeStamp = Math.floor(Date.now() / 1000).toString();
    const nonceStr = Math.random().toString(36).substring(2, 15);

    const paymentParams = {
      appId: "wx1234567890abcdef",
      timeStamp,
      nonceStr,
      package: `prepay_id=${prepayId}`,
      signType: "RSA",
      paySign: "mock_signature_placeholder",
    };

    const response: ApiResponse<{
      orderId: string;
      prepayId: string;
      paymentParams: typeof paymentParams;
      paymentUrl: string;
    }> = {
      code: 200,
      message: "获取微信支付参数成功",
      data: {
        orderId,
        prepayId,
        paymentParams,
        paymentUrl: `weixin://wxpay/bizpayurl?pr=${orderId}`,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      code: 500,
      message: "获取微信支付参数失败",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      const response: ApiResponse<null> = {
        code: 400,
        message: "订单号不能为空",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const isPaid = Math.random() > 0.3;

    const response: ApiResponse<{
      orderId: string;
      status: string;
      tradeNo?: string;
      paidAt?: string;
    }> = {
      code: 200,
      message: isPaid ? "订单已支付" : "订单未支付",
      data: {
        orderId,
        status: isPaid ? "paid" : "pending",
        tradeNo: isPaid ? `WX${Date.now()}` : undefined,
        paidAt: isPaid ? new Date().toISOString() : undefined,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      code: 500,
      message: "查询支付状态失败",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
