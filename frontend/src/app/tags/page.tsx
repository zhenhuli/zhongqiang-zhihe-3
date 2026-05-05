'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getTags, getArticles, Tag, Article } from '@/lib/api';

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagCounts, setTagCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [tagsData, articlesResponse] = await Promise.all([
          getTags(),
          getArticles({ pageSize: 1000 }),
        ]);
        
        setTags(tagsData);
        
        // 计算每个标签的文章数量
        const counts: Record<string, number> = {};
        articlesResponse.items.forEach((article: Article) => {
          if (article.tags && article.tags.length > 0) {
            article.tags.forEach((tag) => {
              counts[tag] = (counts[tag] || 0) + 1;
            });
          }
        });
        setTagCounts(counts);
      } catch (error) {
        console.error('获取数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 按文章数量排序标签
  const sortedTags = [...tags].sort((a, b) => {
    const countA = tagCounts[a.slug] || 0;
    const countB = tagCounts[b.slug] || 0;
    return countB - countA;
  });

  // 获取最大文章数用于计算标签大小
  const maxCount = Math.max(...sortedTags.map(t => tagCounts[t.slug] || 0), 1);

  // 计算标签字体大小
  const getTagSize = (count: number) => {
    const ratio = count / maxCount;
    if (ratio >= 0.8) return 'text-lg';
    if (ratio >= 0.5) return 'text-base';
    if (ratio >= 0.2) return 'text-sm';
    return 'text-xs';
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="flex flex-wrap gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-8 bg-gray-200 rounded-full w-20"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">文章标签</h1>
        <p className="text-gray-600">共 {tags.length} 个标签</p>
      </div>

      {/* 标签云 */}
      {sortedTags.length > 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="flex flex-wrap gap-4 items-center justify-center">
            {sortedTags.map((tag) => {
              const count = tagCounts[tag.slug] || 0;
              const size = getTagSize(count);
              
              return (
                <Link
                  key={tag.id}
                  href={`/tags/${tag.slug}`}
                  className={`group inline-flex items-center ${size} font-medium px-4 py-2 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100 hover:text-purple-900 transition-all hover:scale-105`}
                >
                  <span className="text-purple-400 mr-1.5">#</span>
                  <span>{tag.name}</span>
                  {count > 0 && (
                    <span className="ml-2 px-2 py-0.5 bg-white text-purple-600 text-xs rounded-full border border-purple-200">
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无标签</h3>
          <p className="text-gray-500">标签将在文章发布后显示</p>
        </div>
      )}

      {/* 使用提示 */}
      <div className="mt-12">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-100">
          <h3 className="text-lg font-semibold text-purple-900 mb-3">💡 标签使用技巧</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h4 className="font-medium text-gray-900 mb-1">精准分类</h4>
              <p className="text-sm text-gray-500">使用标签可以让文章更精准地被分类和检索</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h4 className="font-medium text-gray-900 mb-1">便于搜索</h4>
              <p className="text-sm text-gray-500">读者可以通过标签快速找到感兴趣的文章</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="font-medium text-gray-900 mb-1">灵活使用</h4>
              <p className="text-sm text-gray-500">一篇文章可以添加多个标签，灵活组合</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
