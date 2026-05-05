import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '预约挂号模拟系统',
  description: '一个完整的预约挂号模拟系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="container">
          <header className="header">
            <h1>🏥 预约挂号模拟系统</h1>
            <nav className="nav">
              <Link href="/" className="active">
                预约挂号
              </Link>
              <Link href="/appointments">
                我的预约
              </Link>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
