import { NextResponse } from 'next/server';
import { getCategories } from '@/data/attractions';
import { ApiResponse } from '@/types';

export async function GET() {
  try {
    const categories = getCategories();
    
    const response: ApiResponse<string[]> = {
      success: true,
      data: categories
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '获取景点分类失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
