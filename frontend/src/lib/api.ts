const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  status: 'published' | 'draft' | 'archived';
  views: number;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: number;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: number;
}

export interface Draft {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 通用请求函数
async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });
  
  if (!response.ok) {
    throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
  }
  
  if (response.status === 204) {
    return {} as T;
  }
  
  return response.json();
}

// 文章 API
export async function getArticles(params?: {
  category?: string;
  tag?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResponse<Article>> {
  const searchParams = new URLSearchParams();
  
  if (params?.category) searchParams.append('category', params.category);
  if (params?.tag) searchParams.append('tag', params.tag);
  if (params?.status) searchParams.append('status', params.status);
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.pageSize) searchParams.append('pageSize', params.pageSize.toString());
  
  const queryString = searchParams.toString();
  const endpoint = queryString ? `/articles?${queryString}` : '/articles';
  
  return fetchAPI<PaginatedResponse<Article>>(endpoint);
}

export async function getArticle(id: string): Promise<Article> {
  return fetchAPI<Article>(`/articles/${id}`);
}

export async function createArticle(data: {
  title: string;
  content: string;
  category: string;
  tags: string[];
  status?: 'published' | 'draft' | 'archived';
}): Promise<Article> {
  return fetchAPI<Article>('/articles', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateArticle(
  id: string,
  data: Partial<{
    title: string;
    content: string;
    category: string;
    tags: string[];
    status: 'published' | 'draft' | 'archived';
  }>
): Promise<Article> {
  return fetchAPI<Article>(`/articles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteArticle(id: string): Promise<void> {
  return fetchAPI<void>(`/articles/${id}`, {
    method: 'DELETE',
  });
}

// 分类 API
export async function getCategories(): Promise<Category[]> {
  return fetchAPI<Category[]>('/categories');
}

export async function getCategoryBySlug(slug: string): Promise<Category> {
  return fetchAPI<Category>(`/categories/${slug}`);
}

export async function createCategory(data: {
  name: string;
  slug: string;
}): Promise<Category> {
  return fetchAPI<Category>('/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 标签 API
export async function getTags(): Promise<Tag[]> {
  return fetchAPI<Tag[]>('/tags');
}

export async function getTagBySlug(slug: string): Promise<Tag> {
  return fetchAPI<Tag>(`/tags/${slug}`);
}

export async function createTag(data: {
  name: string;
  slug: string;
}): Promise<Tag> {
  return fetchAPI<Tag>('/tags', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 草稿 API
export async function getDrafts(): Promise<Draft[]> {
  return fetchAPI<Draft[]>('/drafts');
}

export async function getDraft(id: string): Promise<Draft> {
  return fetchAPI<Draft>(`/drafts/${id}`);
}

export async function createDraft(data: {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
}): Promise<Draft> {
  return fetchAPI<Draft>('/drafts', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateDraft(
  id: string,
  data: Partial<{
    title: string;
    content: string;
    category: string;
    tags: string[];
  }>
): Promise<Draft> {
  return fetchAPI<Draft>(`/drafts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteDraft(id: string): Promise<void> {
  return fetchAPI<void>(`/drafts/${id}`, {
    method: 'DELETE',
  });
}

// 统计 API
export async function getStats(): Promise<{
  articles: {
    total: number;
    published: number;
    draft: number;
    archived: number;
  };
  categories: number;
  tags: number;
  drafts: number;
}> {
  return fetchAPI('/stats');
}
