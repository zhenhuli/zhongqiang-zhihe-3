'use client';

import Link from 'next/link';
import { MapPin, Calendar, Plus } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();
  
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <MapPin className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">旅游行程规划</span>
            </Link>
            
            <nav className="hidden md:flex space-x-6">
              <Link
                href="/"
                className={`text-sm font-medium transition-colors ${
                  pathname === '/'
                    ? 'text-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                首页
              </Link>
              <Link
                href="/itineraries"
                className={`text-sm font-medium transition-colors ${
                  pathname === '/itineraries' || pathname.startsWith('/itineraries/')
                    ? 'text-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                我的行程
              </Link>
              <Link
                href="/itineraries/new"
                className="inline-flex items-center space-x-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>新建行程</span>
              </Link>
            </nav>
          </div>
          
          <div className="md:hidden flex items-center space-x-4">
            <Link
              href="/itineraries/new"
              className="inline-flex items-center space-x-1 px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>新建</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
