import Link from 'next/link';
import { Article, Category, Tag } from '@/lib/api';
import { formatDate, formatRelativeTime, formatViews } from '@/utils/date';

interface ArticleCardProps {
  article: Article;
  categories?: Category[];
  tags?: Tag[];
}

export default function ArticleCard({ article, categories = [], tags = [] }: ArticleCardProps) {
  // 获取分类名称
  const categoryName = categories.find(c => c.slug === article.category)?.name || article.category;
  
  // 获取标签名称
  const articleTags = article.tags.map(tagSlug => {
    const tag = tags.find(t => t.slug === tagSlug);
    return tag?.name || tagSlug;
  });
  
  // 截取文章摘要（去除 HTML 标签）
  const getExcerpt = (content: string, maxLength: number = 200) => {
    const text = content.replace(/<[^>]*>/g, '');
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  };
  
  return (
    <article className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* 标题 */}
      <Link 
        href={`/articles/${article.id}`}
        className="block group"
      >
        <h2 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 transition-colors mb-3">
          {article.title}
        </h2>
      </Link>
      
      {/* 元信息 */}
      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-4">
        {/* 时间 */}
        <time 
          dateTime={new Date(article.createdAt).toISOString()}
          title={formatDate(article.createdAt)}
        >
          {formatRelativeTime(article.createdAt)}
        </time>
        
        {/* 分类 */}
        {article.category && (
          <Link 
            href={`/categories/${article.category}`}
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 hover:bg-primary-200 transition-colors"
          >
            {categoryName}
          </Link>
        )}
        
        {/* 阅读量 */}
        <span className="inline-flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          {formatViews(article.views)}
        </span>
      </div>
      
      {/* 摘要 */}
      <p className="text-gray-600 mb-4 leading-relaxed">
        {getExcerpt(article.content)}
      </p>
      
      {/* 标签 */}
      {articleTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {articleTags.map((tagName, index) => (
            <Link
              key={index}
              href={`/tags/${article.tags[index]}`}
              className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
              <span className="text-gray-400 mr-1">#</span>
              {tagName}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}
