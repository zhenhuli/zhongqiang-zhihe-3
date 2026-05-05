'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  
  const navLinks = [
    { href: '/', label: '首页', active: pathname === '/' },
    { href: '/categories', label: '分类', active: pathname.startsWith('/categories') },
    { href: '/tags', label: '标签', active: pathname.startsWith('/tags') },
    { href: '/drafts', label: '草稿', active: pathname.startsWith('/drafts') },
    { href: '/write', label: '写文章', active: pathname === '/write' },
  ];
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-primary-600 hover:text-primary-700">
                个人博客
              </Link>
            </div>
            
            <div className="flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    link.active
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>
      
      {/* 主内容区 */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      
      {/* 页脚 */}
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} 个人博客. 基于 Next.js + Express 构建</p>
        </div>
      </footer>
    </div>
  );
}
