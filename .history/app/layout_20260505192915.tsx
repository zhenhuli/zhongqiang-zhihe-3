'use client';

import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/lib/auth';

export const metadata: Metadata = {
  title: '预约挂号模拟系统',
  description: '一个完整的预约挂号模拟系统',
};

function NavBar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>🏥 预约挂号模拟系统</h1>
        {user && (
          <div style={{ fontSize: '14px' }}>
            <span>欢迎，{user.name}</span>
            <button
              onClick={logout}
              style={{
                marginLeft: '15px',
                padding: '5px 12px',
                backgroundColor: 'transparent',
                border: '1px solid white',
                color: 'white',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              退出登录
            </button>
          </div>
        )}
      </div>
      <nav className="nav">
        <Link href="/" className={pathname === '/' ? 'active' : ''}>
          预约挂号
        </Link>
        <Link href="/appointments" className={pathname === '/appointments' ? 'active' : ''}>
          我的预约
        </Link>
      </nav>
    </header>
  );
}

function RootLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <html lang="zh-CN">
        <body>
          <div className="container">
            <div className="loading">加载中...</div>
          </div>
        </body>
      </html>
    );
  }

  return (
    <html lang="zh-CN">
      <body>
        <div className="container">
          {user && <NavBar />}
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <RootLayoutContent>{children}</RootLayoutContent>
    </AuthProvider>
  );
}
