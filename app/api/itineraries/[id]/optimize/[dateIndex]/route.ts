import { NextResponse } from 'next/server';
import { optimizeRoute } from '@/data/itineraries';
import { ApiResponse, RouteOptimizationSuggestion } from '@/types';

interface Params {
  params: {
    id: string;
    dateIndex: string;
  };
}

export async function GET(request: Request, { params }: Params) {
  try {
    const { id, dateIndex } = params;
    const index = parseInt(dateIndex, 10);
    
    if (isNaN(index)) {
      const response: ApiResponse<null> = {
        success: false,
        error: '无效的日期索引'
      };
      return NextResponse.json(response, { status: 400 });
    }
    
    const suggestion = optimizeRoute(id, index);
    
    if (!suggestion) {
      const response: ApiResponse<null> = {
        success: false,
        error: '无法优化路线，可能是景点数量不足或已经是最优路线'
      };
      return NextResponse.json(response, { status: 404 });
    }
    
    const response: ApiResponse<RouteOptimizationSuggestion> = {
      success: true,
      data: suggestion
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '获取路线优化建议失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
