import { Department, Doctor, Schedule, Appointment, User } from './types';
import fs from 'fs';
import path from 'path';

// 数据存储路径
const DATA_DIR = path.join(process.cwd(), 'data');
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SCHEDULES_FILE = path.join(DATA_DIR, 'schedules.json');

// 内存存储
let departments: Department[] = [];
let doctors: Doctor[] = [];
let schedules: Schedule[] = [];
let appointments: Appointment[] = [];
let users: User[] = [];

// 确保数据目录存在
const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

// 从文件加载数据
const loadFromFile = <T>(filePath: string, defaultValue: T): T => {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data) as T;
    }
  } catch (error) {
    console.error(`Error loading ${filePath}:`, error);
  }
  return defaultValue;
};

// 保存数据到文件
const saveToFile = <T>(filePath: string, data: T): void => {
  try {
    ensureDataDir();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Error saving ${filePath}:`, error);
  }
};

// 初始化基础数据（科室、医生、排班）
const initializeBaseData = () => {
  // 科室数据
  departments = [
    { id: 'd1', name: '内科', description: '治疗内科疾病' },
    { id: 'd2', name: '外科', description: '治疗外科疾病' },
    { id: 'd3', name: '儿科', description: '治疗儿童疾病' },
    { id: 'd4', name: '妇科', description: '治疗妇科疾病' },
  ];

  // 医生数据
  doctors = [
    { id: 'doc1', name: '张医生', departmentId: 'd1', title: '主任医师', description: '擅长心血管疾病治疗' },
    { id: 'doc2', name: '李医生', departmentId: 'd1', title: '副主任医师', description: '擅长消化系统疾病' },
    { id: 'doc3', name: '王医生', departmentId: 'd2', title: '主任医师', description: '擅长普外科手术' },
    { id: 'doc4', name: '赵医生', departmentId: 'd2', title: '副主任医师', description: '擅长骨科疾病' },
    { id: 'doc5', name: '刘医生', departmentId: 'd3', title: '主任医师', description: '擅长儿科常见病' },
    { id: 'doc6', name: '陈医生', departmentId: 'd4', title: '主任医师', description: '擅长妇科肿瘤' },
  ];

  // 尝试从文件加载排班，如果没有则生成
  const savedSchedules = loadFromFile<Schedule[]>(SCHEDULES_FILE, []);
  if (savedSchedules.length > 0) {
    schedules = savedSchedules;
  } else {
    // 生成未来7天的排班
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];

      // 为每个医生生成排班
      doctors.forEach((doctor, index) => {
        // 每个医生在某些天有排班
        if ((i + index) % 2 === 0) {
          schedules.push({
            id: `sched_${doctor.id}_${dateStr}`,
            doctorId: doctor.id,
            date: dateStr,
            timeSlots: [
              { id: 'ts1', startTime: '08:00', endTime: '08:30', maxCapacity: 5, remaining: 5 },
              { id: 'ts2', startTime: '08:30', endTime: '09:00', maxCapacity: 5, remaining: 5 },
              { id: 'ts3', startTime: '09:00', endTime: '09:30', maxCapacity: 5, remaining: 5 },
              { id: 'ts4', startTime: '09:30', endTime: '10:00', maxCapacity: 5, remaining: 5 },
              { id: 'ts5', startTime: '10:00', endTime: '10:30', maxCapacity: 5, remaining: 5 },
              { id: 'ts6', startTime: '14:00', endTime: '14:30', maxCapacity: 5, remaining: 5 },
              { id: 'ts7', startTime: '14:30', endTime: '15:00', maxCapacity: 5, remaining: 5 },
              { id: 'ts8', startTime: '15:00', endTime: '15:30', maxCapacity: 5, remaining: 5 },
            ],
          });
        }
      });
    }
    // 保存排班到文件
    saveToFile(SCHEDULES_FILE, schedules);
  }

  // 从文件加载预约数据
  appointments = loadFromFile<Appointment[]>(APPOINTMENTS_FILE, []);

  // 从文件加载用户数据
  users = loadFromFile<User[]>(USERS_FILE, []);
};

// 同步排班剩余号源（根据预约记录）
const syncScheduleRemaining = () => {
  // 重置所有时段剩余号源
  schedules.forEach(schedule => {
    schedule.timeSlots.forEach(timeSlot => {
      timeSlot.remaining = timeSlot.maxCapacity;
    });
  });

  // 根据预约记录更新剩余号源
  appointments.forEach(appointment => {
    if (appointment.status === 'active') {
      const schedule = schedules.find(s => s.id === appointment.scheduleId);
      if (schedule) {
        const timeSlot = schedule.timeSlots.find(ts => ts.id === appointment.timeSlotId);
        if (timeSlot) {
          timeSlot.remaining -= 1;
        }
      }
    }
  });

  // 保存更新后的排班
  saveToFile(SCHEDULES_FILE, schedules);
};

initializeBaseData();
syncScheduleRemaining();

// 用户相关操作
export const findUser = (idCard: string): User | undefined => {
  return users.find(u => u.idCard === idCard);
};

export const getUserById = (userId: string): User | undefined => {
  return users.find(u => u.id === userId);
};

export const createUser = (name: string, idCard: string, phone: string): User => {
  const user: User = {
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    name,
    idCard,
    phone,
  };
  users.push(user);
  saveToFile(USERS_FILE, users);
  return user;
};

// 导出存储操作函数
export const getDepartments = (): Department[] => [...departments];

export const getDoctors = (departmentId?: string): Doctor[] => {
  if (departmentId) {
    return doctors.filter(doc => doc.departmentId === departmentId);
  }
  return [...doctors];
};

export const getSchedules = (doctorId?: string, date?: string): Schedule[] => {
  let result = [...schedules];
  if (doctorId) {
    result = result.filter(s => s.doctorId === doctorId);
  }
  if (date) {
    result = result.filter(s => s.date === date);
  }
  return result;
};

export const getAppointments = (userId?: string): Appointment[] => {
  let result = [...appointments];
  if (userId) {
    result = result.filter(a => a.userId === userId);
  }
  return result;
};

export const createAppointment = (
  userId: string,
  doctorId: string,
  scheduleId: string,
  timeSlotId: string
): { success: boolean; message: string; appointment?: Appointment } => {
  // 查找排班
  const schedule = schedules.find(s => s.id === scheduleId);
  if (!schedule) {
    return { success: false, message: '排班不存在' };
  }

  // 查找时段
  const timeSlot = schedule.timeSlots.find(ts => ts.id === timeSlotId);
  if (!timeSlot) {
    return { success: false, message: '时段不存在' };
  }

  // 检查号源
  if (timeSlot.remaining <= 0) {
    return { success: false, message: '该时段号源已满' };
  }

  // 检查同一时段是否已预约
  const existingAppointment = appointments.find(
    a => a.userId === userId && 
         a.scheduleId === scheduleId && 
         a.timeSlotId === timeSlotId && 
         a.status === 'active'
  );
  if (existingAppointment) {
    return { success: false, message: '您已预约过该时段' };
  }

  // 创建预约
  const appointment: Appointment = {
    id: `appt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    doctorId,
    scheduleId,
    timeSlotId,
    date: schedule.date,
    time: `${timeSlot.startTime}-${timeSlot.endTime}`,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  appointments.push(appointment);

  // 减少剩余号源
  timeSlot.remaining -= 1;

  // 保存到文件
  saveToFile(APPOINTMENTS_FILE, appointments);
  saveToFile(SCHEDULES_FILE, schedules);

  return { success: true, message: '预约成功', appointment };
};

export const cancelAppointment = (appointmentId: string): { success: boolean; message: string } => {
  const appointment = appointments.find(a => a.id === appointmentId);
  if (!appointment) {
    return { success: false, message: '预约不存在' };
  }

  if (appointment.status === 'cancelled') {
    return { success: false, message: '该预约已取消' };
  }

  // 更新预约状态
  appointment.status = 'cancelled';

  // 恢复号源
  const schedule = schedules.find(s => s.id === appointment.scheduleId);
  if (schedule) {
    const timeSlot = schedule.timeSlots.find(ts => ts.id === appointment.timeSlotId);
    if (timeSlot) {
      timeSlot.remaining += 1;
    }
  }

  // 保存到文件
  saveToFile(APPOINTMENTS_FILE, appointments);
  saveToFile(SCHEDULES_FILE, schedules);

  return { success: true, message: '取消成功' };
};
