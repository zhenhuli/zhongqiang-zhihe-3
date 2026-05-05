import { NextResponse } from 'next/server';
import { createAppointment, getAppointments } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json(
      { success: false, message: '缺少用户ID' },
      { status: 400 }
    );
  }

  const appointments = getAppointments(userId);
  return NextResponse.json({ success: true, data: appointments });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, doctorId, scheduleId, timeSlotId } = body;

    if (!userId || !doctorId || !scheduleId || !timeSlotId) {
      return NextResponse.json(
        { success: false, message: '缺少必要参数' },
        { status: 400 }
      );
    }

    const result = createAppointment(userId, doctorId, scheduleId, timeSlotId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}
