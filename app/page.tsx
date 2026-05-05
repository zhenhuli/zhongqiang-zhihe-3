'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import LoginForm from '@/components/LoginForm';
import type { Department, Doctor, TimeSlot } from '@/lib/types';

interface ScheduleData {
  schedules: any[];
  availableDates: string[];
  dateGroups: Record<string, any[]>;
}

function AppointmentContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [scheduleData, setScheduleData] = useState<ScheduleData | null>(null);
  
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{
    scheduleId: string;
    timeSlotId: string;
  } | null>(null);
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // 获取科室列表
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch('/api/departments');
        const result = await response.json();
        if (result.success) {
          setDepartments(result.data);
        }
      } catch (err) {
        setError('获取科室列表失败');
      }
    };
    fetchDepartments();
  }, []);

  // 当科室选择变化时，获取医生列表
  useEffect(() => {
    if (!selectedDepartment) {
      setDoctors([]);
      setSelectedDoctor('');
      setScheduleData(null);
      return;
    }

    const fetchDoctors = async () => {
      try {
        const response = await fetch(`/api/doctors?departmentId=${selectedDepartment}`);
        const result = await response.json();
        if (result.success) {
          setDoctors(result.data);
        }
      } catch (err) {
        setError('获取医生列表失败');
      }
    };
    fetchDoctors();
  }, [selectedDepartment]);

  // 当医生选择变化时，获取排班信息
  useEffect(() => {
    if (!selectedDoctor) {
      setScheduleData(null);
      setSelectedDate('');
      setSelectedTimeSlot(null);
      return;
    }

    const fetchSchedules = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/schedules?doctorId=${selectedDoctor}`);
        const result = await response.json();
        if (result.success) {
          setScheduleData(result.data);
        }
      } catch (err) {
        setError('获取排班信息失败');
      } finally {
        setLoading(false);
      }
    };
    fetchSchedules();
  }, [selectedDoctor]);

  // 提交预约
  const handleSubmit = async () => {
    if (!selectedTimeSlot || !user) {
      setError('请选择预约时段');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          doctorId: selectedDoctor,
          scheduleId: selectedTimeSlot.scheduleId,
          timeSlotId: selectedTimeSlot.timeSlotId,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setSuccess('预约成功！即将跳转到我的预约页面...');
        // 重置表单
        setSelectedDepartment('');
        setSelectedDoctor('');
        setSelectedDate('');
        setSelectedTimeSlot(null);
        
        // 2秒后跳转到我的预约页面
        setTimeout(() => {
          router.push('/appointments');
        }, 2000);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('提交预约失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 格式化日期显示
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDay = weekDays[date.getDay()];
    return `${month}月${day}日 ${weekDay}`;
  };

  // 获取当前选择日期的时段
  const getAvailableTimeSlots = () => {
    if (!scheduleData || !selectedDate || !scheduleData.dateGroups[selectedDate]) {
      return [];
    }
    return scheduleData.dateGroups[selectedDate];
  };

  return (
    <div>
      <div className="card">
        <h2>📅 预约挂号</h2>
        
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        {/* 选择科室 */}
        <div className="form-group">
          <label>选择科室</label>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            disabled={submitting}
          >
            <option value="">请选择科室</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>

        {/* 选择医生 */}
        {selectedDepartment && (
          <div className="form-group">
            <label>选择医生</label>
            {doctors.length > 0 ? (
              <div className="doctor-list">
                {doctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className={`doctor-item ${selectedDoctor === doctor.id ? 'selected' : ''}`}
                    onClick={() => {
                      if (!submitting) {
                        setSelectedDoctor(doctor.id);
                      }
                    }}
                  >
                    <h3>
                      {doctor.name}
                      <span className="title">{doctor.title}</span>
                    </h3>
                    <p className="description">{doctor.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>暂无医生信息</p>
            )}
          </div>
        )}

        {/* 加载状态 */}
        {loading && <div className="loading">正在加载排班信息...</div>}

        {/* 选择日期 */}
        {selectedDoctor && scheduleData && !loading && (
          <div className="form-group">
            <label>选择日期</label>
            {scheduleData.availableDates.length > 0 ? (
              <div className="date-selector">
                {scheduleData.availableDates.map((date) => (
                  <button
                    key={date}
                    className={`date-btn ${selectedDate === date ? 'active' : ''}`}
                    onClick={() => {
                      if (!submitting) {
                        setSelectedDate(date);
                        setSelectedTimeSlot(null);
                      }
                    }}
                    disabled={submitting}
                  >
                    {formatDate(date)}
                  </button>
                ))}
              </div>
            ) : (
              <p>该医生近期暂无排班</p>
            )}
          </div>
        )}

        {/* 选择时段 */}
        {selectedDate && getAvailableTimeSlots().length > 0 && (
          <div className="form-group">
            <label>选择时段</label>
            {getAvailableTimeSlots().map((schedule, scheduleIndex) => (
              <div key={scheduleIndex} className="time-slots">
                {schedule.timeSlots.map((timeSlot: TimeSlot) => {
                  const isSelected = 
                    selectedTimeSlot?.scheduleId === schedule.scheduleId &&
                    selectedTimeSlot?.timeSlotId === timeSlot.id;
                  const isDisabled = timeSlot.remaining <= 0;

                  return (
                    <div
                      key={timeSlot.id}
                      className={`time-slot ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
                      onClick={() => {
                        if (!isDisabled && !submitting) {
                          setSelectedTimeSlot({
                            scheduleId: schedule.scheduleId,
                            timeSlotId: timeSlot.id,
                          });
                        }
                      }}
                    >
                      <div className="time">
                        {timeSlot.startTime}-{timeSlot.endTime}
                      </div>
                      <div className="remaining">
                        {isDisabled ? '号源已满' : `剩余 ${timeSlot.remaining} 号`}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* 提交按钮 */}
        {selectedTimeSlot && (
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? '提交中...' : '确认预约'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AppointmentPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="card">
        <div className="loading">加载中...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return <AppointmentContent />;
}
