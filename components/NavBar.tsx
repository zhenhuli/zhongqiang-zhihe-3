'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function NavBar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <header className="header">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>🏥 预约挂号模拟系统</h1>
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
