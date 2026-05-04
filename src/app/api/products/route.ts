import { NextResponse } from "next/server";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { PaginatedResponse, Product } from "@/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const categoryId = searchParams.get("categoryId");
    const keyword = searchParams.get("keyword");
    const sortBy = searchParams.get("sortBy") || "sales";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    let filteredProducts: Product[] = [...products];

    if (categoryId && categoryId !== "1") {
      filteredProducts = filteredProducts.filter(
        (product) => product.categoryId === categoryId
      );
    }

    if (keyword) {
      const lowerKeyword = keyword.toLowerCase();
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(lowerKeyword) ||
          product.description.toLowerCase().includes(lowerKeyword) ||
          product.categoryName.toLowerCase().includes(lowerKeyword) ||
          product.tags.some((tag) => tag.toLowerCase().includes(lowerKeyword))
      );
    }

    filteredProducts.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "price":
          comparison = a.price - b.price;
          break;
        case "sales":
          comparison = a.sales - b.sales;
          break;
        case "stock":
          comparison = a.stock - b.stock;
          break;
        default:
          comparison = a.sales - b.sales;
      }
      return sortOrder === "desc" ? -comparison : comparison;
    });

    const total = filteredProducts.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const paginatedProducts = filteredProducts.slice(
      startIndex,
      startIndex + pageSize
    );

    const response: PaginatedResponse<Product> = {
      code: 200,
      message: "获取商品列表成功",
      data: {
        list: paginatedProducts,
        total,
        page,
        pageSize,
        totalPages,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: PaginatedResponse<Product> = {
      code: 500,
      message: "获取商品列表失败",
      data: {
        list: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
      },
    };
    return NextResponse.json(response, { status: 500 });
  }
}
