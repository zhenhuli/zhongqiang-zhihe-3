'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { itineraryApi } from '@/lib/api';
import { formatDate, formatDateShort, formatMinutes, getDaysBetween } from '@/lib/utils';
import { Itinerary, ItineraryItem, DailyItinerary } from '@/types';
import {
  ArrowLeft,
  Printer,
  Edit3,
  Calendar,
  MapPin,
  Clock,
  Hotel,
  Bus,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

export default function ItineraryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const itineraryId = params.id as string;

  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [itineraryId]);

  async function loadData() {
    try {
      setLoading(true);
      const data = await itineraryApi.getById(itineraryId);
      setItinerary(data);
    } catch (err) {
      setError('加载行程详情失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function goToPrevDay() {
    if (currentDayIndex > 0) {
      setCurrentDayIndex(currentDayIndex - 1);
    }
  }

  function goToNextDay() {
    if (itinerary && currentDayIndex < itinerary.days.length - 1) {
      setCurrentDayIndex(currentDayIndex + 1);
    }
  }

  const totalAttractions = itinerary?.days.reduce((sum, day) => sum + day.items.length, 0) || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-10 bg-gray-200 rounded w-1/3"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!itinerary || error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <AlertCircle className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {error || '行程不存在'}
            </h2>
            <Link
              href="/itineraries"
              className="inline-flex items-center text-primary-600 hover:text-primary-700"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              返回行程列表
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentDay = itinerary.days[currentDayIndex];
  const totalDays = itinerary.days.length;

  function renderDayCard(day: DailyItinerary, dayIndex: number, isScreenView: boolean = false) {
    return (
      <div key={day.date} className={`${isScreenView ? '' : 'print-break'} page-break-inside-avoid`}>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  第 {dayIndex + 1} 天
                </h2>
                <p className="text-primary-100 mt-1">
                  {formatDate(day.date)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-white">
                  {day.items.length} 个景点
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {day.items.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">这一天还没有安排景点</p>
              </div>
            ) : (
              <div className="space-y-4">
                {day.items.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-start bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-shrink-0 mr-4">
                      <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                    </div>
                    
                    <div className="flex-shrink-0 mr-4">
                      <img
                        src={item.attraction.imageUrl}
                        alt={item.attraction.name}
                        className="w-24 h-24 object-cover rounded-xl"
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.attraction.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-50 text-primary-700">
                          {item.attraction.category}
                        </span>
                        <span className="flex items-center text-sm text-gray-500">
                          <Clock className="h-4 w-4 mr-1" />
                          {formatMinutes(item.attraction.estimatedVisitTime)}
                        </span>
                        <span className="flex items-center text-sm text-gray-500">
                          ⭐ {item.attraction.rating}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        {item.attraction.description}
                      </p>
                      <div className="mt-2 text-sm text-gray-500">
                        <p>📍 {item.attraction.address}</p>
                        <p>🕐 {item.attraction.openingHours}</p>
                      </div>
                      {item.notes && (
                        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm text-yellow-800">
                            <span className="font-medium">备注：</span>
                            {item.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(day.accommodation || day.transportation) && (
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h4 className="font-medium text-gray-900 mb-4">当日安排</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {day.accommodation && (
                    <div className="flex items-start p-4 bg-blue-50 border border-blue-200 rounded-xl">
                      <Hotel className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-blue-800">住宿</p>
                        <p className="text-sm text-blue-700 mt-1">
                          {day.accommodation}
                        </p>
                      </div>
                    </div>
                  )}
                  {day.transportation && (
                    <div className="flex items-start p-4 bg-green-50 border border-green-200 rounded-xl">
                      <Bus className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-green-800">交通</p>
                        <p className="text-sm text-green-700 mt-1">
                          {day.transportation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          
          .print-only {
            display: block !important;
          }
          
          .print-break {
            page-break-before: always;
          }
          
          body {
            background: white !important;
          }
          
          @page {
            margin: 1cm;
          }
        }
        
        @media screen {
          .print-only {
            display: none !important;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 no-print">
          <div>
            <Link
              href="/itineraries"
              className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              返回行程列表
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              {itinerary.name}
            </h1>
            {itinerary.description && (
              <p className="text-gray-500 mt-2">{itinerary.description}</p>
            )}
          </div>
          
          <div className="flex items-center space-x-3 mt-4 sm:mt-0">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center px-4 py-2.5 text-gray-700 font-medium bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <Printer className="h-4 w-4 mr-2" />
              打印行程单
            </button>
            <Link
              href={`/itineraries/${itineraryId}/edit`}
              className="inline-flex items-center px-4 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
            >
              <Edit3 className="h-4 w-4 mr-2" />
              编辑行程
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mr-4">
                <Calendar className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">行程天数</p>
                <p className="text-lg font-semibold text-gray-900">
                  {totalDays} 天
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mr-4">
                <MapPin className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">景点数量</p>
                <p className="text-lg font-semibold text-gray-900">
                  {totalAttractions} 个
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mr-4">
                <Clock className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">行程日期</p>
                <p className="text-sm font-semibold text-gray-900">
                  {formatDateShort(itinerary.startDate)} - {formatDateShort(itinerary.endDate)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="no-print mb-4">
          <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-2">
            <button
              onClick={goToPrevDay}
              disabled={currentDayIndex === 0}
              className="inline-flex items-center px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-5 w-5 mr-1" />
              上一天
            </button>
            
            <div className="flex items-center space-x-2">
              {itinerary.days.map((day, index) => (
                <button
                  key={day.date}
                  onClick={() => setCurrentDayIndex(index)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    index === currentDayIndex
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  第 {index + 1} 天
                </button>
              ))}
            </div>
            
            <button
              onClick={goToNextDay}
              disabled={currentDayIndex === totalDays - 1}
              className="inline-flex items-center px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一天
              <ChevronRight className="h-5 w-5 ml-1" />
            </button>
          </div>
        </div>

        <div className="no-print mb-6">
          {renderDayCard(currentDay, currentDayIndex, true)}
        </div>

        <div className="print-only space-y-6">
          <div className="text-center mb-8 pb-4 border-b-2 border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {itinerary.name}
            </h1>
            {itinerary.description && (
              <p className="text-gray-600">{itinerary.description}</p>
            )}
            <div className="flex justify-center items-center gap-6 mt-4 text-sm text-gray-600">
              <span>📅 {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}</span>
              <span>📍 共 {totalDays} 天</span>
              <span>🎯 {totalAttractions} 个景点</span>
            </div>
          </div>
          
          {itinerary.days.map((day, index) => (
            <div key={day.date}>
              {index > 0 && <div className="my-4 border-t border-dashed border-gray-300"></div>}
              {renderDayCard(day, index, false)}
            </div>
          ))}
          
          <div className="text-center mt-8 pt-4 border-t border-gray-200 text-sm text-gray-500">
            <p>行程单由旅游行程规划系统生成</p>
            <p className="mt-1">生成时间: {new Date().toLocaleString('zh-CN')}</p>
          </div>
        </div>

        <div className="mt-8 p-6 bg-white rounded-xl shadow-sm border border-gray-200 no-print">
          <h3 className="font-semibold text-gray-900 mb-4">行程总览</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {itinerary.days.map((day, index) => (
              <div
                key={day.date}
                onClick={() => setCurrentDayIndex(index)}
                className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                  index === currentDayIndex
                    ? 'bg-primary-50 border-primary-300'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${
                    index === currentDayIndex ? 'text-primary-700' : 'text-gray-700'
                  }`}>
                    第 {index + 1} 天
                  </span>
                  <span className={`text-sm ${
                    index === currentDayIndex ? 'text-primary-600' : 'text-gray-500'
                  }`}>
                    {day.items.length} 个景点
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDateShort(day.date)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500 no-print">
          <p>打印提示：点击页面右上角"打印行程单"按钮或使用 Ctrl+P 快捷键</p>
          <p className="mt-1">打印时将自动包含所有日期的完整行程信息</p>
        </div>
      </div>
    </div>
  );
}
