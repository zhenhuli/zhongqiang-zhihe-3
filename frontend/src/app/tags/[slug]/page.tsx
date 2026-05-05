'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getArticles, getTags, getTagBySlug, getCategories, Article, Tag, Category } from '@/lib/api';
import ArticleCard from '@/components/ArticleCard';
import Pagination from '@/components/Pagination';

export default function TagDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [tag, setTag] = useState<Tag | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const pageSize = 10;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [tagData, tagsData, categoriesData, articlesResponse] = await Promise.all([
          getTagBySlug(slug),
          getTags(),
          getCategories(),
          getArticles({ tag: slug, page: currentPage, pageSize }),
        ]);
        
        setTag(tagData);
        setTags(tagsData);
        setCategories(categoriesData);
        setArticles(articlesResponse.items);
        setTotalPages(articlesResponse.totalPages);
        setTotal(articlesResponse.total);
      } catch (error) {
        console.error('获取数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-6 mt-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!tag) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-xl font-medium text-gray-900 mb-2">标签不存在</h3>
        <p className="text-gray-500 mb-6">您访问的标签不存在或已被删除</p>
        <Link
          href="/tags"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 transition-colors"
        >
          返回标签列表
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 面包屑导航 */}
      <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-primary-600 transition-colors">首页</Link>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link href="/tags" className="hover:text-primary-600 transition-colors">标签</Link>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-900">{tag.name}</span>
      </nav>

      {/* 标签标题 */}
      <div className="mb-8">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-purple-400 text-lg">#</span>
              <h1 className="text-3xl font-bold text-gray-900">{tag.name}</h1>
            </div>
            <p className="text-gray-500 mt-1">共 {total} 篇文章</p>
          </div>
        </div>
      </div>

      {/* 文章列表 */}
      {articles.length > 0 ? (
        <div className="space-y-6">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              categories={categories}
              tags={tags}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">该标签暂无文章</h3>
          <p className="text-gray-500 mb-6">快来发布第一篇带有 #{tag.name} 标签的文章吧！</p>
          <div className="flex justify-center space-x-4">
            <Link
              href="/write"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 transition-colors"
            >
              写文章
            </Link>
            <Link
              href="/tags"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              浏览其他标签
            </Link>
          </div>
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="pt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            baseUrl={`/tags/${slug}`}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* 相关标签 */}
      {tags.length > 1 && (
        <div className="mt-12">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">相关标签</h3>
          <div className="flex flex-wrap gap-3">
            {tags
              .filter(t => t.slug !== slug)
              .slice(0, 8)
              .map((relatedTag) => (
                <Link
                  key={relatedTag.id}
                  href={`/tags/${relatedTag.slug}`}
                  className="inline-flex items-center text-sm px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-purple-100 hover:text-purple-700 transition-colors"
                >
                  <span className="text-gray-400 mr-1">#</span>
                  {relatedTag.name}
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
