'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { itineraryApi } from '@/lib/api';
import { formatDate, getDaysBetween } from '@/lib/utils';
import { Itinerary } from '@/types';
import {
  Calendar,
  Plus,
  Trash2,
  Edit3,
  MapPin,
  ClipboardList,
  Eye,
} from 'lucide-react';

export default function ItinerariesPage() {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadItineraries();
  }, []);

  async function loadItineraries() {
    try {
      const data = await itineraryApi.getAll();
      setItineraries(data);
    } catch (error) {
      console.error('加载行程列表失败:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这个行程吗？')) return;
    
    try {
      setDeletingId(id);
      await itineraryApi.delete(id);
      setItineraries(prev => prev.filter(i => i.id !== id));
    } catch (error) {
      alert('删除失败，请重试');
    } finally {
      setDeletingId(null);
    }
  }

  const totalAttractions = (itinerary: Itinerary) => {
    return itinerary.days.reduce((sum, day) => sum + day.items.length, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <ClipboardList className="h-8 w-8 text-primary-600 mr-3" />
              我的行程
            </h1>
            <p className="mt-1 text-gray-500">
              共 {itineraries.length} 个行程
            </p>
          </div>
          <Link
            href="/itineraries/new"
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/25"
          >
            <Plus className="h-5 w-5 mr-2" />
            新建行程
          </Link>
        </div>

        {itineraries.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-4">
              <Calendar className="h-12 w-12 text-primary-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              还没有创建任何行程
            </h2>
            <p className="text-gray-500 mb-6">
              开始规划您的第一次旅行吧
            </p>
            <Link
              href="/itineraries/new"
              className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              创建第一个行程
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {itineraries.map((itinerary) => (
              <div
                key={itinerary.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-4 py-3">
                  <h3 className="text-white font-semibold text-lg truncate">
                    {itinerary.name}
                  </h3>
                  {itinerary.description && (
                    <p className="text-primary-100 text-sm mt-1 line-clamp-1">
                      {itinerary.description}
                    </p>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                    <span>
                      {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                    <span>
                      共 {getDaysBetween(itinerary.startDate, itinerary.endDate)} 天 · {totalAttractions(itinerary)} 个景点
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-100 px-4 py-3 flex items-center justify-between bg-gray-50">
                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/itineraries/${itinerary.id}`}
                      className="inline-flex items-center px-3 py-1.5 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      查看
                    </Link>
                    <Link
                      href={`/itineraries/${itinerary.id}/edit`}
                      className="inline-flex items-center px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Edit3 className="h-4 w-4 mr-1" />
                      编辑
                    </Link>
                  </div>
                  <button
                    onClick={() => handleDelete(itinerary.id)}
                    disabled={deletingId === itinerary.id}
                    className="inline-flex items-center px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
