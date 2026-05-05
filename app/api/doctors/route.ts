import { NextResponse } from 'next/server';
import { getDoctors } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const departmentId = searchParams.get('departmentId');

  const doctors = getDoctors(departmentId || undefined);
  return NextResponse.json({ success: true, data: doctors });
}
