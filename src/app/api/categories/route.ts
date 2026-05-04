import { NextResponse } from "next/server";
import { categories } from "@/data/categories";
import { ApiResponse } from "@/types";

export async function GET() {
  try {
    const response: ApiResponse<typeof categories> = {
      code: 200,
      message: "获取分类列表成功",
      data: categories,
    };
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      code: 500,
      message: "获取分类列表失败",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
