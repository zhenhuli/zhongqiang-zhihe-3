import { NextResponse } from 'next/server';
import { updateItineraryItemNotes, updateDayNotes } from '@/data/itineraries';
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
    const { dateIndex, itemId, notes, accommodation, transportation } = body;
    
    if (dateIndex === undefined) {
      const response: ApiResponse<null> = {
        success: false,
        error: '缺少必要参数'
      };
      return NextResponse.json(response, { status: 400 });
    }
    
    let updatedItinerary: Itinerary | null = null;
    
    if (itemId && notes !== undefined) {
      updatedItinerary = updateItineraryItemNotes(id, dateIndex, itemId, notes);
    } else if (accommodation !== undefined || transportation !== undefined) {
      updatedItinerary = updateDayNotes(id, dateIndex, accommodation, transportation);
    }
    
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
      error: '更新备注失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
