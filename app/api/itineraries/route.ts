import { NextResponse } from 'next/server';
import { getItineraries, createItinerary, createDailyItineraries } from '@/data/itineraries';
import { ApiResponse, Itinerary } from '@/types';

export async function GET() {
  try {
    const itineraries = getItineraries();
    
    const response: ApiResponse<Itinerary[]> = {
      success: true,
      data: itineraries
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '获取行程列表失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, startDate, endDate } = body;
    
    if (!name || !startDate || !endDate) {
      const response: ApiResponse<null> = {
        success: false,
        error: '缺少必要参数'
      };
      return NextResponse.json(response, { status: 400 });
    }
    
    const days = createDailyItineraries(startDate, endDate);
    
    const newItinerary = createItinerary({
      name,
      description: description || '',
      startDate,
      endDate,
      days
    });
    
    const response: ApiResponse<Itinerary> = {
      success: true,
      data: newItinerary
    };
    
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '创建行程失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
