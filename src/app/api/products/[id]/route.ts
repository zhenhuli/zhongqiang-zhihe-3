import { NextResponse } from "next/server";
import { products } from "@/data/products";
import { ApiResponse, Product } from "@/types";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const productId = params.id;
    const product = products.find((p) => p.id === productId);

    if (!product) {
      const response: ApiResponse<null> = {
        code: 404,
        message: "商品不存在",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse<Product> = {
      code: 200,
      message: "获取商品详情成功",
      data: product,
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      code: 500,
      message: "获取商品详情失败",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
