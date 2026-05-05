import { NextResponse } from 'next/server';
import { getItineraryById, updateItinerary, deleteItinerary } from '@/data/itineraries';
import { ApiResponse, Itinerary } from '@/types';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(request: Request, { params }: Params) {
  try {
    const { id } = params;
    const itinerary = getItineraryById(id);
    
    if (!itinerary) {
      const response: ApiResponse<null> = {
        success: false,
        error: '行程不存在'
      };
      return NextResponse.json(response, { status: 404 });
    }
    
    const response: ApiResponse<Itinerary> = {
      success: true,
      data: itinerary
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '获取行程详情失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const updatedItinerary = updateItinerary(id, body);
    
    if (!updatedItinerary) {
      const response: ApiResponse<null> = {
        success: false,
        error: '行程不存在'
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
      error: '更新行程失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = params;
    const success = deleteItinerary(id);
    
    if (!success) {
      const response: ApiResponse<null> = {
        success: false,
        error: '行程不存在'
      };
      return NextResponse.json(response, { status: 404 });
    }
    
    const response: ApiResponse<null> = {
      success: true
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '删除行程失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
