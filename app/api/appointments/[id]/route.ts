import { NextResponse } from 'next/server';
import { cancelAppointment } from '@/lib/store';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const appointmentId = params.id;

    if (!appointmentId) {
      return NextResponse.json(
        { success: false, message: '缺少预约ID' },
        { status: 400 }
      );
    }

    const result = cancelAppointment(appointmentId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}
