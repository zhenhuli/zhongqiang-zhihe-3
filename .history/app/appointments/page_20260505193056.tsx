'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import LoginForm from '@/components/LoginForm';
import type { Appointment, Doctor, Department } from '@/lib/types';

interface AppointmentWithDetails extends Appointment {
  doctorName?: string;
  doctorTitle?: string;
  departmentName?: string;
}

function AppointmentsContent() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // 获取数据
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        
        // 并行获取预约、医生和科室信息
        const [appointmentsRes, doctorsRes, departmentsRes] = await Promise.all([
          fetch(`/api/appointments?userId=${user.id}`),
          fetch('/api/doctors'),
          fetch('/api/departments'),
        ]);

        const appointmentsData = await appointmentsRes.json();
        const doctorsData = await doctorsRes.json();
        const departmentsData = await departmentsRes.json();

        if (appointmentsData.success) {
          setAppointments(appointmentsData.data);
        } else {
          setError(appointmentsData.message || '获取预约信息失败');
        }

        if (doctorsData.success) {
          setDoctors(doctorsData.data);
        }

        if (departmentsData.success) {
          setDepartments(departmentsData.data);
        }
      } catch (err) {
        setError('获取数据失败');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // 取消预约
  const handleCancel = async (appointmentId: string) => {
    if (!confirm('确定要取消这个预约吗？')) {
      return;
    }

    try {
      setCancellingId(appointmentId);
      setError('');

      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'PATCH',
      });

      const result = await response.json();
      
      if (result.success) {
        // 更新本地状态
        setAppointments((prev) =>
          prev.map((appt) =>
            appt.id === appointmentId ? { ...appt, status: 'cancelled' as const } : appt
          )
        );
        alert('取消成功');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('取消预约失败');
    } finally {
      setCancellingId(null);
    }
  };

  // 获取医生信息
  const getDoctorInfo = (doctorId: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    if (!doctor) return { name: '未知医生', title: '', departmentName: '' };

    const department = departments.find((d) => d.id === doctor.departmentId);
    return {
      name: doctor.name,
      title: doctor.title,
      departmentName: department?.name || '未知科室',
    };
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDay = weekDays[date.getDay()];
    return `${year}年${month}月${day}日 ${weekDay}`;
  };

  // 按状态和日期排序
  const sortedAppointments = [...appointments].sort((a, b) => {
    // 首先按状态排序，有效的在前
    if (a.status !== b.status) {
      return a.status === 'active' ? -1 : 1;
    }
    // 然后按日期排序，最近的在前
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  if (loading) {
    return (
      <div className="card">
        <div className="loading">正在加载预约信息...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2>📋 我的预约</h2>
        
        {error && <div className="error">{error}</div>}

        {sortedAppointments.length === 0 ? (
          <div className="loading">
            <p>暂无预约记录</p>
            <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
              您可以在"预约挂号"页面进行预约
            </p>
          </div>
        ) : (
          <div className="appointment-list">
            {sortedAppointments.map((appointment) => {
              const doctorInfo = getDoctorInfo(appointment.doctorId);
              const isActive = appointment.status === 'active';

              return (
                <div
                  key={appointment.id}
                  className={`appointment-item ${!isActive ? 'cancelled' : ''}`}
                >
                  <div className="appointment-info">
                    <h3>
                      {doctorInfo.departmentName} - {doctorInfo.name}
                      {doctorInfo.title && <span style={{ fontSize: '14px', color: '#666', marginLeft: '8px' }}>({doctorInfo.title})</span>}
                      <span className={`status-badge ${isActive ? 'status-active' : 'status-cancelled'}`}>
                        {isActive ? '有效' : '已取消'}
                      </span>
                    </h3>
                    <p>📅 日期：{formatDate(appointment.date)}</p>
                    <p>⏰ 时间：{appointment.time}</p>
                    <p style={{ fontSize: '12px', color: '#999' }}>
                      预约时间：{new Date(appointment.createdAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  <div>
                    {isActive ? (
                      <button
                        className="btn btn-danger"
                        onClick={() => handleCancel(appointment.id)}
                        disabled={cancellingId === appointment.id}
                      >
                        {cancellingId === appointment.id ? '取消中...' : '取消预约'}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AppointmentsPage() {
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

  return <AppointmentsContent />;
}
