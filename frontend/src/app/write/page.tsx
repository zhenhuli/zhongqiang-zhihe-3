'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';
import { 
  getCategories, 
  getTags, 
  getDraft, 
  createDraft, 
  updateDraft,
  createArticle,
  Category,
  Tag
} from '@/lib/api';

// 动态引入 ReactQuill（SSR 不兼容）
const ReactQuill = dynamic(
  () => import('react-quill'),
  { ssr: false }
);

export default function WritePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const draftId = searchParams.get('draft');

  // 表单状态
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');

  // 数据状态
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null);

  // 自动保存定时器
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 编辑器模块配置
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['blockquote', 'code-block'],
      ['link', 'image'],
      ['clean']
    ]
  };

  // 获取分类和标签数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, tagsData] = await Promise.all([
          getCategories(),
          getTags(),
        ]);
        setCategories(categoriesData);
        setTags(tagsData);
      } catch (error) {
        console.error('获取数据失败:', error);
      }
    };
    fetchData();
  }, []);

  // 从草稿加载
  useEffect(() => {
    if (draftId) {
      const loadDraft = async () => {
        try {
          const draft = await getDraft(draftId);
          setTitle(draft.title);
          setContent(draft.content);
          setSelectedCategory(draft.category);
          setSelectedTags(draft.tags);
          setCurrentDraftId(draft.id);
        } catch (error) {
          console.error('加载草稿失败:', error);
        }
      };
      loadDraft();
    }
  }, [draftId]);

  // 自动保存草稿
  const autoSaveDraft = async () => {
    if (!title && !content) return;
    
    try {
      setSavingDraft(true);
      
      if (currentDraftId) {
        await updateDraft(currentDraftId, {
          title,
          content,
          category: selectedCategory,
          tags: selectedTags
        });
      } else {
        const newDraft = await createDraft({
          title,
          content,
          category: selectedCategory,
          tags: selectedTags
        });
        setCurrentDraftId(newDraft.id);
      }
    } catch (error) {
      console.error('自动保存失败:', error);
    } finally {
      setSavingDraft(false);
    }
  };

  // 内容变化时设置自动保存
  useEffect(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    
    autoSaveTimerRef.current = setTimeout(() => {
      autoSaveDraft();
    }, 3000); // 3秒后自动保存

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [title, content, selectedCategory, selectedTags]);

  // 手动保存草稿
  const handleSaveDraft = async () => {
    await autoSaveDraft();
    alert('草稿已保存！');
  };

  // 发布文章
  const handlePublish = async () => {
    if (!title.trim()) {
      alert('请输入文章标题！');
      return;
    }
    if (!content.trim()) {
      alert('请输入文章内容！');
      return;
    }
    
    try {
      setPublishing(true);
      
      const newArticle = await createArticle({
        title: title.trim(),
        content,
        category: selectedCategory,
        tags: selectedTags,
        status: 'published'
      });
      
      // 如果有草稿，删除它
      if (currentDraftId) {
        await import('@/lib/api').then(({ deleteDraft }) => deleteDraft(currentDraftId));
      }
      
      alert('文章发布成功！');
      router.push(`/articles/${newArticle.id}`);
    } catch (error) {
      console.error('发布失败:', error);
      alert('发布失败，请重试！');
    } finally {
      setPublishing(false);
    }
  };

  // 切换标签选择
  const toggleTag = (tagSlug: string) => {
    setSelectedTags(prev => 
      prev.includes(tagSlug)
        ? prev.filter(t => t !== tagSlug)
        : [...prev, tagSlug]
    );
  };

  // 添加自定义标签
  const handleAddCustomTag = () => {
    if (customTag.trim() && !selectedTags.includes(customTag.trim())) {
      setSelectedTags(prev => [...prev, customTag.trim()]);
      setCustomTag('');
    }
  };

  // 获取标签名称
  const getTagName = (tagSlug: string) => {
    return tags.find(t => t.slug === tagSlug)?.name || tagSlug;
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* 页面标题 */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">写文章</h1>
        
        {/* 保存状态 */}
        <div className="flex items-center space-x-4">
          {savingDraft && (
            <span className="text-sm text-gray-500 flex items-center">
              <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              自动保存中...
            </span>
          )}
          {currentDraftId && !savingDraft && (
            <span className="text-sm text-green-600">✓ 已自动保存</span>
          )}
        </div>
      </div>

      {/* 主要内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 左侧编辑器 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 标题输入 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入文章标题..."
              className="w-full text-2xl font-bold border-none outline-none placeholder-gray-400"
            />
          </div>

          {/* 富文本编辑器 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <ReactQuill
              theme="snow"
              value={content}
              onChange={setContent}
              modules={modules}
              placeholder="开始撰写文章..."
              className="min-h-[500px]"
            />
          </div>
        </div>

        {/* 右侧设置栏 */}
        <div className="space-y-6">
          {/* 分类设置 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">分类</h3>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">选择分类</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* 标签设置 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">标签</h3>
            
            {/* 已选择的标签 */}
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedTags.map((tagSlug, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700"
                  >
                    <span className="text-purple-400 mr-1">#</span>
                    {getTagName(tagSlug)}
                    <button
                      onClick={() => toggleTag(tagSlug)}
                      className="ml-1.5 hover:text-purple-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* 可选标签 */}
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.slug)}
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedTags.includes(tag.slug)
                      ? 'bg-primary-100 text-primary-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span className="mr-1">#</span>
                  {tag.name}
                </button>
              ))}
            </div>

            {/* 自定义标签 */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustomTag()}
                placeholder="添加自定义标签"
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <button
                onClick={handleAddCustomTag}
                className="px-3 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 transition-colors"
              >
                添加
              </button>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="space-y-3">
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-white bg-primary-600 rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {publishing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  发布中...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  发布文章
                </>
              )}
            </button>

            <button
              onClick={handleSaveDraft}
              disabled={savingDraft}
              className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              保存草稿
            </button>
          </div>

          {/* 草稿列表链接 */}
          <div className="text-center">
            <a
              href="/drafts"
              className="inline-flex items-center text-sm text-gray-500 hover:text-primary-600 transition-colors"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              查看草稿箱
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
