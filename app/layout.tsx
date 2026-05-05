import './globals.css';
import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth';
import NavBar from '@/components/NavBar';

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
        <AuthProvider>
          <div className="container">
            <NavBar />
            <main>{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
