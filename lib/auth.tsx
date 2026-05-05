'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from './types';

interface AuthContextType {
  user: User | null;
  login: (idCard: string, name?: string, phone?: string) => Promise<{ success: boolean; message: string; needRegister?: boolean }>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // 初始化时从localStorage加载用户信息
  useEffect(() => {
    const savedUser = localStorage.getItem('hospital_user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser) as User;
        setUser(parsedUser);
      } catch (error) {
        console.error('Failed to parse saved user:', error);
        localStorage.removeItem('hospital_user');
      }
    }
    setLoading(false);
  }, []);

  // 登录/注册
  const login = async (idCard: string, name?: string, phone?: string): Promise<{ success: boolean; message: string; needRegister?: boolean }> => {
    try {
      const response = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, idCard, phone }),
      });

      const result = await response.json();

      if (result.success && result.data) {
        setUser(result.data);
        localStorage.setItem('hospital_user', JSON.stringify(result.data));
        return { success: true, message: result.message };
      } else {
        return { 
          success: false, 
          message: result.message, 
          needRegister: result.needRegister 
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: '登录失败，请重试' };
    }
  };

  // 登出
  const logout = () => {
    setUser(null);
    localStorage.removeItem('hospital_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
