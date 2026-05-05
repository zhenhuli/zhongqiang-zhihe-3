import { NextResponse } from 'next/server';
import { getDepartments } from '@/lib/store';

export async function GET() {
  const departments = getDepartments();
  return NextResponse.json({ success: true, data: departments });
}
