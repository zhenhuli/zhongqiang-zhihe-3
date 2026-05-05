'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import ItineraryDay from '@/components/ItineraryDay';
import { attractionApi, itineraryApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Attraction, Itinerary, DailyItinerary, RouteOptimizationSuggestion } from '@/types';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import {
  ArrowLeft,
  Printer,
  Eye,
  Save,
  Search,
  Filter,
  MapPin,
  GripVertical,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

export default function EditItineraryPage() {
  const params = useParams();
  const router = useRouter();
  const itineraryId = params.id as string;

  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [optimizingDay, setOptimizingDay] = useState<number | null>(null);
  const [optimizationSuggestion, setOptimizationSuggestion] = useState<RouteOptimizationSuggestion | null>(null);

  useEffect(() => {
    loadData();
  }, [itineraryId]);

  async function loadData() {
    try {
      setLoading(true);
      const [itineraryData, attractionsData, categoriesData] = await Promise.all([
        itineraryApi.getById(itineraryId),
        attractionApi.getAll(),
        attractionApi.getCategories(),
      ]);
      setItinerary(itineraryData);
      setAttractions(attractionsData);
      setCategories(categoriesData);
    } catch (err) {
      setError('加载数据失败，请刷新页面重试');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filteredAttractions = attractions.filter(a => {
    const addedIds = itinerary?.days.flatMap(day => 
      day.items.map(item => item.attractionId)
    ) || [];
    
    if (addedIds.includes(a.id)) return false;
    
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      if (!a.name.toLowerCase().includes(keyword) &&
          !a.description.toLowerCase().includes(keyword)) {
        return false;
      }
    }
    
    if (selectedCategory && a.category !== selectedCategory) {
      return false;
    }
    
    return true;
  });

  async function handleDragEnd(result: DropResult) {
    if (!itinerary) return;
    
    const { source, destination } = result;
    
    if (!destination) return;
    if (source.droppableId === destination.droppableId && 
        source.index === destination.index) {
      return;
    }

    if (source.droppableId.startsWith('attractions-')) {
      const attractionId = result.draggableId;
      const dayIndex = parseInt(destination.droppableId.replace('day-', ''), 10);
      
      try {
        setSaving(true);
        const updated = await itineraryApi.addAttraction(
          itineraryId,
          attractionId,
          dayIndex
        );
        setItinerary(updated);
      } catch (err) {
        setError('添加景点失败');
        console.error(err);
      } finally {
        setSaving(false);
      }
    } else {
      const sourceDayIndex = parseInt(source.droppableId.replace('day-', ''), 10);
      const destDayIndex = parseInt(destination.droppableId.replace('day-', ''), 10);
      
      try {
        setSaving(true);
        const updated = await itineraryApi.reorder(
          itineraryId,
          sourceDayIndex,
          destDayIndex,
          source.index,
          destination.index
        );
        setItinerary(updated);
      } catch (err) {
        setError('重排行程失败');
        console.error(err);
      } finally {
        setSaving(false);
      }
    }
  }

  async function handleRemoveItem(dayIndex: number, itemId: string) {
    if (!itinerary) return;
    
    try {
      setSaving(true);
      const updated = await itineraryApi.removeAttraction(itineraryId, dayIndex, itemId);
      setItinerary(updated);
    } catch (err) {
      setError('移除景点失败');
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateNotes(
    dayIndex: number,
    options: {
      itemId?: string;
      notes?: string;
      accommodation?: string;
      transportation?: string;
    }
  ) {
    if (!itinerary) return;
    
    try {
      setSaving(true);
      const updated = await itineraryApi.updateNotes(itineraryId, dayIndex, options);
      setItinerary(updated);
    } catch (err) {
      setError('更新备注失败');
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleOptimize(dayIndex: number) {
    if (!itinerary) return;
    
    try {
      setOptimizingDay(dayIndex);
      setOptimizationSuggestion(null);
      
      const suggestion = await itineraryApi.optimizeRoute(itineraryId, dayIndex);
      if (suggestion) {
        setOptimizationSuggestion(suggestion);
      } else {
        setError('当前路线已经是最优的，或景点数量不足');
      }
    } catch (err) {
      setError('获取优化建议失败');
      console.error(err);
    } finally {
      setOptimizingDay(null);
    }
  }

  async function applyOptimization() {
    if (!itinerary || !optimizationSuggestion) return;
    
    const dayIndex = optimizationSuggestion.dayIndex;
    const day = itinerary.days[dayIndex];
    const orderedItems = optimizationSuggestion.suggestedOrder.map(
      id => day.items.find(item => item.attractionId === id)!
    );
    
    for (let i = 0; i < orderedItems.length; i++) {
      const currentIndex = day.items.findIndex(item => item.id === orderedItems[i].id);
      if (currentIndex !== i) {
        await itineraryApi.reorder(
          itineraryId,
          dayIndex,
          dayIndex,
          currentIndex,
          i
        );
      }
    }
    
    setOptimizationSuggestion(null);
    loadData();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-96 bg-gray-200 rounded-xl"></div>
              <div className="lg:col-span-2 h-96 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <AlertCircle className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">行程不存在</h2>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {error && (
        <div className="fixed top-4 right-4 z-50 max-w-md bg-red-50 border border-red-200 rounded-xl p-4 shadow-lg no-print">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={() => setError('')}
              className="ml-4 text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {optimizationSuggestion && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                <Sparkles className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">路线优化建议</h3>
                <p className="text-sm text-gray-500">{optimizationSuggestion.reason}</p>
              </div>
            </div>
            
            <div className="bg-primary-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-primary-700">
                优化后可节省约 <span className="font-semibold">{optimizationSuggestion.estimatedTimeSaved} 分钟</span> 交通时间
              </p>
            </div>
            
            <div className="flex space-x-4">
              <button
                onClick={() => setOptimizationSuggestion(null)}
                className="flex-1 px-4 py-2.5 text-gray-700 font-medium border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
              >
                暂不应用
              </button>
              <button
                onClick={applyOptimization}
                className="flex-1 px-4 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
              >
                应用优化
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 no-print">
          <div>
            <Link
              href="/itineraries"
              className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              返回行程列表
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              {itinerary.name}
            </h1>
            <p className="text-gray-500 mt-1">
              {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)} · {itinerary.days.length} 天
            </p>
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
              href={`/itineraries/${itineraryId}`}
              className="inline-flex items-center px-4 py-2.5 text-gray-700 font-medium bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <Eye className="h-4 w-4 mr-2" />
              预览
            </Link>
          </div>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 no-print">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-6">
                <div className="px-4 py-3 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-900 flex items-center">
                    <MapPin className="h-5 w-5 text-primary-600 mr-2" />
                    可选景点
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    拖拽景点到右侧行程中
                  </p>
                </div>
                
                <div className="p-4 space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      placeholder="搜索景点..."
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white"
                  >
                    <option value="">全部分类</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  
                  <Droppable droppableId="attractions-list" isDropDisabled={true}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="space-y-3 max-h-[600px] overflow-y-auto pr-1"
                      >
                        {filteredAttractions.length === 0 ? (
                          <div className="text-center py-8">
                            <p className="text-gray-400 text-sm">
                              {searchKeyword || selectedCategory 
                                ? '没有找到匹配的景点'
                                : '所有景点都已添加到行程中'}
                            </p>
                          </div>
                        ) : (
                          filteredAttractions.map((attraction, index) => (
                            <Draggable
                              key={attraction.id}
                              draggableId={attraction.id}
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className={`bg-gray-50 rounded-lg border ${
                                    snapshot.isDragging 
                                      ? 'border-primary-400 shadow-lg' 
                                      : 'border-gray-200 hover:border-primary-300'
                                  } transition-all cursor-grab active:cursor-grabbing`}
                                >
                                  <div {...provided.dragHandleProps}>
                                    <div className="flex items-start p-3">
                                      <div className="flex items-center mr-2 text-gray-400">
                                        <GripVertical className="h-4 w-4" />
                                      </div>
                                      <div className="flex-shrink-0 w-12 h-12">
                                        <img
                                          src={attraction.imageUrl}
                                          alt={attraction.name}
                                          className="w-full h-full object-cover rounded-lg"
                                        />
                                      </div>
                                      <div className="flex-1 ml-3 min-w-0">
                                        <h4 className="font-medium text-gray-900 text-sm truncate">
                                          {attraction.name}
                                        </h4>
                                        <div className="flex items-center mt-1">
                                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-primary-50 text-primary-700">
                                            {attraction.category}
                                          </span>
                                          <span className="ml-2 text-xs text-gray-500">
                                            ⭐ {attraction.rating}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="space-y-6">
                {itinerary.days.map((day, dayIndex) => (
                  <ItineraryDay
                    key={day.date}
                    day={day}
                    dayIndex={dayIndex}
                    itineraryId={itineraryId}
                    onRemoveItem={(itemId) => handleRemoveItem(dayIndex, itemId)}
                    onUpdateNotes={(options) => handleUpdateNotes(dayIndex, options)}
                    onOptimize={() => handleOptimize(dayIndex)}
                    isOptimizing={optimizingDay === dayIndex}
                  />
                ))}
              </div>
            </div>
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}
