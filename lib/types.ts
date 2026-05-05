export interface Department {
  id: string;
  name: string;
  description: string;
}

export interface Doctor {
  id: string;
  name: string;
  departmentId: string;
  title: string;
  description: string;
}

export interface Schedule {
  id: string;
  doctorId: string;
  date: string;
  timeSlots: TimeSlot[];
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  remaining: number;
}

export interface User {
  id: string;
  name: string;
  idCard: string;
  phone: string;
}

export interface Appointment {
  id: string;
  userId: string;
  doctorId: string;
  scheduleId: string;
  timeSlotId: string;
  date: string;
  time: string;
  status: 'active' | 'cancelled';
  createdAt: string;
}
