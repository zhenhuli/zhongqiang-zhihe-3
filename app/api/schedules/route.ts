import { NextResponse } from 'next/server';
import { getSchedules } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get('doctorId');
  const date = searchParams.get('date');

  const schedules = getSchedules(doctorId || undefined, date || undefined);
  
  // 转换为更友好的格式，包含日期列表和时段信息
  const dateGroups: Record<string, any[]> = {};
  schedules.forEach(schedule => {
    if (!dateGroups[schedule.date]) {
      dateGroups[schedule.date] = [];
    }
    dateGroups[schedule.date].push({
      scheduleId: schedule.id,
      doctorId: schedule.doctorId,
      timeSlots: schedule.timeSlots,
    });
  });

  return NextResponse.json({ 
    success: true, 
    data: {
      schedules,
      availableDates: Object.keys(dateGroups).sort(),
      dateGroups,
    }
  });
}
