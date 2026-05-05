import { NextResponse } from 'next/server';
import { getAttractions, searchAttractions, getCategories } from '@/data/attractions';
import { ApiResponse, Attraction } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get('keyword') || '';
    const category = searchParams.get('category') || '';
    
    let attractions: Attraction[];
    if (keyword || category) {
      attractions = searchAttractions(keyword, category || undefined);
    } else {
      attractions = getAttractions();
    }
    
    const response: ApiResponse<Attraction[]> = {
      success: true,
      data: attractions
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '获取景点列表失败'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
