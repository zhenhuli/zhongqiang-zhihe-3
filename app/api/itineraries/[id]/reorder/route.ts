import { NextResponse } from 'next/server';
import { reorderAttractions, moveAttractionBetweenDays } from '@/data/itineraries';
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
    const { sourceDateIndex, destinationDateIndex, sourceIndex, destinationIndex } = body;
    
    if (sourceDateIndex === undefined || destinationDateIndex === undefined ||
        sourceIndex === undefined || destinationIndex === undefined) {
      const response: ApiResponse<null> = {
        success: false,
        error: '缺少必要参数'
      };
      return NextResponse.json(response, { status: 400 });
    }
    
    let updatedItinerary: Itinerary | null;
    
    if (sourceDateIndex === destinationDateIndex) {
      updatedItinerary = reorderAttractions(id, sourceDateIndex, sourceIndex, destinationIndex);
    } else {
      updatedItinerary = moveAttractionBetweenDays(
        id, sourceDateIndex, destinationDateIndex, sourceIndex, destinationIndex
      );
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
      error: '重排行程失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
