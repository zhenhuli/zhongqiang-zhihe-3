import {
  Attraction,
  Itinerary,
  RouteOptimizationSuggestion,
  ApiResponse,
} from '@/types';

const API_BASE = '/api';

async function fetchApi<T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  
  return response.json();
}

export const attractionApi = {
  async getAll(keyword?: string, category?: string): Promise<Attraction[]> {
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (category) params.set('category', category);
    
    const queryString = params.toString();
    const url = `${API_BASE}/attractions${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetchApi<Attraction[]>(url);
    if (!response.success || !response.data) {
      throw new Error(response.error || '获取景点列表失败');
    }
    return response.data;
  },
  
  async getCategories(): Promise<string[]> {
    const response = await fetchApi<string[]>(`${API_BASE}/attractions/categories`);
    if (!response.success || !response.data) {
      throw new Error(response.error || '获取景点分类失败');
    }
    return response.data;
  },
};

export const itineraryApi = {
  async getAll(): Promise<Itinerary[]> {
    const response = await fetchApi<Itinerary[]>(`${API_BASE}/itineraries`);
    if (!response.success || !response.data) {
      throw new Error(response.error || '获取行程列表失败');
    }
    return response.data;
  },
  
  async getById(id: string): Promise<Itinerary> {
    const response = await fetchApi<Itinerary>(`${API_BASE}/itineraries/${id}`);
    if (!response.success || !response.data) {
      throw new Error(response.error || '获取行程详情失败');
    }
    return response.data;
  },
  
  async create(data: {
    name: string;
    description?: string;
    startDate: string;
    endDate: string;
  }): Promise<Itinerary> {
    const response = await fetchApi<Itinerary>(`${API_BASE}/itineraries`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || '创建行程失败');
    }
    return response.data;
  },
  
  async update(id: string, data: Partial<Itinerary>): Promise<Itinerary> {
    const response = await fetchApi<Itinerary>(`${API_BASE}/itineraries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || '更新行程失败');
    }
    return response.data;
  },
  
  async delete(id: string): Promise<void> {
    const response = await fetchApi<null>(`${API_BASE}/itineraries/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.error || '删除行程失败');
    }
  },
  
  async addAttraction(itineraryId: string, attractionId: string, dateIndex: number): Promise<Itinerary> {
    const response = await fetchApi<Itinerary>(`${API_BASE}/itineraries/${itineraryId}/add-attraction`, {
      method: 'POST',
      body: JSON.stringify({ attractionId, dateIndex }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || '添加景点失败');
    }
    return response.data;
  },
  
  async removeAttraction(itineraryId: string, dateIndex: number, itemId: string): Promise<Itinerary> {
    const response = await fetchApi<Itinerary>(`${API_BASE}/itineraries/${itineraryId}/remove-attraction`, {
      method: 'POST',
      body: JSON.stringify({ dateIndex, itemId }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || '移除景点失败');
    }
    return response.data;
  },
  
  async reorder(
    itineraryId: string,
    sourceDateIndex: number,
    destinationDateIndex: number,
    sourceIndex: number,
    destinationIndex: number
  ): Promise<Itinerary> {
    const response = await fetchApi<Itinerary>(`${API_BASE}/itineraries/${itineraryId}/reorder`, {
      method: 'POST',
      body: JSON.stringify({
        sourceDateIndex,
        destinationDateIndex,
        sourceIndex,
        destinationIndex,
      }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || '重排行程失败');
    }
    return response.data;
  },
  
  async updateNotes(
    itineraryId: string,
    dateIndex: number,
    options: {
      itemId?: string;
      notes?: string;
      accommodation?: string;
      transportation?: string;
    }
  ): Promise<Itinerary> {
    const response = await fetchApi<Itinerary>(`${API_BASE}/itineraries/${itineraryId}/update-notes`, {
      method: 'POST',
      body: JSON.stringify({
        dateIndex,
        ...options,
      }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || '更新备注失败');
    }
    return response.data;
  },
  
  async optimizeRoute(itineraryId: string, dateIndex: number): Promise<RouteOptimizationSuggestion | null> {
    const response = await fetchApi<RouteOptimizationSuggestion>(
      `${API_BASE}/itineraries/${itineraryId}/optimize/${dateIndex}`
    );
    if (!response.success || !response.data) {
      return null;
    }
    return response.data;
  },
};
