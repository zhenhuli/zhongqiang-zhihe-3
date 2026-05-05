import { NextResponse } from 'next/server';
import { removeAttractionFromItinerary } from '@/data/itineraries';
import { ApiResponse, Itinerary } from '@/types';

interface Params {
  params: {
    id: string;
  };
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = params;
    const body = await request.json();
    const { dateIndex, itemId } = body;
    
    if (dateIndex === undefined || !itemId) {
      const response: ApiResponse<null> = {
        success: false,
        error: '缺少必要参数'
      };
      return NextResponse.json(response, { status: 400 });
    }
    
    const updatedItinerary = removeAttractionFromItinerary(id, dateIndex, itemId);
    
    if (!updatedItinerary) {
      const response: ApiResponse<null> = {
        success: false,
        error: '行程不存在或参数无效'
      };
      return NextResponse.json(response, { status: 404 });
    }
    
    const response: ApiResponse<Itinerary> = {
      success: true,
      data: updatedItinerary
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '移除景点失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
