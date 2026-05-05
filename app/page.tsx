'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import AttractionCard from '@/components/AttractionCard';
import { attractionApi } from '@/lib/api';
import { Attraction } from '@/types';
import { Search, Filter, MapPin, Calendar, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filteredAttractions, setFilteredAttractions] = useState<Attraction[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterAttractions();
  }, [attractions, searchKeyword, selectedCategory]);

  async function loadData() {
    try {
      const [attractionsData, categoriesData] = await Promise.all([
        attractionApi.getAll(),
        attractionApi.getCategories(),
      ]);
      setAttractions(attractionsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  }

  function filterAttractions() {
    let filtered = [...attractions];
    
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      filtered = filtered.filter(a =>
        a.name.toLowerCase().includes(keyword) ||
        a.description.toLowerCase().includes(keyword) ||
        a.address.toLowerCase().includes(keyword)
      );
    }
    
    if (selectedCategory) {
      filtered = filtered.filter(a => a.category === selectedCategory);
    }
    
    setFilteredAttractions(filtered);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <section className="bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 text-white no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-yellow-300 mr-2" />
              <h1 className="text-4xl md:text-5xl font-bold">
                开始规划您的完美旅程
              </h1>
            </div>
            <p className="mt-4 text-lg text-primary-100 max-w-2xl mx-auto">
              从精选景点中挑选，轻松拖拽编排行程，智能优化路线，让您的旅行更加完美
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/itineraries/new"
                className="inline-flex items-center px-8 py-3 bg-white text-primary-600 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5"
              >
                <Calendar className="h-5 w-5 mr-2" />
                创建新行程
              </Link>
              <Link
                href="/itineraries"
                className="inline-flex items-center px-8 py-3 bg-white/20 text-white font-semibold rounded-xl hover:bg-white/30 transition-all"
              >
                查看我的行程
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <MapPin className="h-6 w-6 text-primary-600 mr-2" />
                热门景点
              </h2>
              <p className="mt-1 text-gray-500">
                共 {attractions.length} 个精选景点供您选择
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索景点名称、地址或描述..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-white cursor-pointer"
              >
                <option value="">全部分类</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {filteredAttractions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">没有找到匹配的景点</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAttractions.map((attraction) => (
                <AttractionCard
                  key={attraction.id}
                  attraction={attraction}
                  showDetails={true}
                />
              ))}
            </div>
          )}
          
          {filteredAttractions.length > 0 && searchKeyword === '' && selectedCategory === '' && (
            <div className="mt-8 text-center">
              <p className="text-gray-500 text-sm">
                提示：点击"创建新行程"按钮开始规划您的旅程，在行程编辑页面可以拖拽景点来编排路线
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white border-t border-gray-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            为什么选择我们的行程规划系统？
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">轻松拖拽编排</h3>
              <p className="text-gray-500">
                直观的拖拽操作，轻松编排每日行程顺序，支持跨日期调整景点
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-4">
                <Sparkles className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">智能路线优化</h3>
              <p className="text-gray-500">
                基于地理位置自动优化路线，减少交通时间，让您的行程更加高效
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-4">
                <Filter className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">便捷添加备注</h3>
              <p className="text-gray-500">
                为每个景点添加备注，设置住宿和交通信息，生成完整行程单
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-sm">
              旅游行程规划系统 - 让您的旅程更加完美
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
