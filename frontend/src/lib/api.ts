export const getApiBaseUrl = (): string => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    try {
      const url = new URL(envUrl);
      if (url.hostname !== hostname && (hostname === 'localhost' || hostname === '127.0.0.1')) {
        url.hostname = hostname;
        return url.toString().replace(/\/$/, ''); // Remove trailing slash
      }
    } catch (e) {
      // fallback
    }
  }
  return envUrl.replace(/\/$/, '');
};

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  params?: Record<string, string | number | undefined>;
  body?: any;
}

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return undefined;
}

export async function fetchApi<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { method = 'GET', headers = {}, params = {}, body } = options;

  const API_BASE_URL = getApiBaseUrl();
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, String(value));
    }
  });

  const headersInit: Record<string, string> = {
    ...headers,
  };

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (!isFormData && !headersInit['Content-Type']) {
    headersInit['Content-Type'] = 'application/json';
  }

  // Add CSRF token for non-GET requests in browser environment
  if (method !== 'GET' && typeof document !== 'undefined') {
    const csrfToken = getCookie('csrftoken');
    if (csrfToken) {
      headersInit['X-CSRFToken'] = csrfToken;
    }
  }

  const response = await fetch(url.toString(), {
    method,
    headers: headersInit,
    body: isFormData ? (body as any) : (body ? JSON.stringify(body) : undefined),
    credentials: 'include',
  });

  if (!response.ok) {
    if (
      (response.status === 401 || response.status === 403) &&
      typeof window !== 'undefined' &&
      window.location.pathname.startsWith('/admin')
    ) {
      localStorage.removeItem('truth_admin_authenticated');
      window.location.reload();
    }
    const errorData = await response.json().catch(() => ({}));
    if (errorData.detail) {
      throw new Error(errorData.detail);
    } else if (Object.keys(errorData).length > 0) {
      const messages = Object.entries(errorData)
        .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : JSON.stringify(errors)}`)
        .join(' | ');
      throw new Error(messages);
    }
    throw new Error(`API Error: ${response.status}`);
  }

  if (response.status === 204) {
    return null as any;
  }

  return response.json();
}

// Admin API
export const adminApi = {
  getDashboardStats: () =>
    fetchApi<{ stats: any[]; recentMagazines: any[] }>('/admin/dashboard/'),
  listUsers: (params?: { search?: string; status?: string; plan?: string }) =>
    fetchApi<any[]>('/admin/users/', { params }),
  getUser: (id: string) =>
    fetchApi<any>(`/admin/users/${id}/`),
  toggleUserStatus: (id: string) =>
    fetchApi<any>(`/admin/users/${id}/toggle_status/`, { method: 'POST' }),
  assignSubscription: (id: string, data: { plan_id: string; end_date?: string; notes?: string }) =>
    fetchApi<any>(`/admin/users/${id}/assign_subscription/`, { method: 'POST', body: data }),
  getUserAuditLogs: (id: string) =>
    fetchApi<any[]>(`/admin/users/${id}/audit_logs/`),
  getUserActivityLogs: (id: string) =>
    fetchApi<any[]>(`/admin/users/${id}/activity_logs/`),
  pruneActivityLogs: () =>
    fetchApi<{ status: string; deleted_count: number }>('/admin/prune-activity-logs/', { method: 'POST' }),
};

// Magazine API
export const magazineApi = {
  list: (params?: { category?: string; lang?: string; page?: number }) =>
    fetchApi<{ results: any[]; count: number } | any[]>('/magazines/', { params }),

  listAll: () =>
    fetchApi<{ results: any[]; count: number } | any[]>('/magazines/', { params: { admin: 'true' } }),

  get: (slug: string) =>
    fetchApi<any>(`/magazine/${slug}/`),

  getById: (id: string) =>
    fetchApi<any>(`/magazines/${id}/`),
};

// Article API
export const articleApi = {
  get: (id: string) =>
    fetchApi<any>(`/article/${id}/`),

  list: (params?: { 
    magazine?: string;
    magazine_slug?: string;
    category?: string;
    is_premium?: boolean;
    is_featured?: boolean;
    language?: string;
    search?: string;
    page?: number;
    admin?: boolean;
  }) => {
    const apiParams: Record<string, string | number | undefined> = {}
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          apiParams[k] = v === true ? 'true' : v === false ? 'false' : v as string | number
        }
      })
    }
    return fetchApi<{ results: any[]; count: number } | any[]>('/articles/', { params: apiParams })
  },

  create: (data: any) =>
    fetchApi<any>('/articles/', {
      method: 'POST',
      body: data,
    }),

  update: (id: string, data: any) =>
    fetchApi<any>(`/articles/${id}/`, {
      method: 'PATCH',
      body: data,
    }),

  delete: (id: string) =>
    fetchApi<any>(`/articles/${id}/`, {
      method: 'DELETE',
    }),
};

// Subscription Plans API
export const plansApi = {
  list: () =>
    fetchApi<any[] | { results: any[] }>('/plans/'),
  createCheckoutSession: (data: { plan_id: string; billing_cycle: string; success_url?: string; cancel_url?: string }) =>
    fetchApi<{ id: string; url: string }>('/payments/create-checkout-session/', {
      method: 'POST',
      body: data,
    }),
};

// User Subscriptions and Stats API
export const subscriptionApi = {
  getMySubscriptions: () => fetchApi<any[]>('/my-subscriptions/'),
  getReadingStats: () => fetchApi<any>('/my-reading-stats/'),
  getReadingHistory: () => fetchApi<any[]>('/my-reading-history/'),
};

// Categories API
export const categoriesApi = {
  list: () =>
    fetchApi<any[] | { results: any[] }>('/categories/'),
};

// Video API
export const videoApi = {
  list: () => fetchApi<any[] | { results: any[] }>('/videos/'),
  get: (id: string) => fetchApi<any>(`/videos/${id}/`),
  create: (data: any) => fetchApi<any>('/videos/', { method: 'POST', body: data }),
  update: (id: string, data: any) => fetchApi<any>(`/videos/${id}/`, { method: 'PATCH', body: data }),
  delete: (id: string) => fetchApi<any>(`/videos/${id}/`, { method: 'DELETE' }),
};

// Health check
export const healthApi = {
  check: () =>
    fetchApi<{ status: string }>('/health/'),
};

// Tracking API
export const trackingApi = {
  trackArticleRead: (articleId: string) =>
    fetchApi<{ status: string }>('/tracking/article-read/', { method: 'POST', body: { article_id: articleId } }),
  trackPageRead: (magazineId: string, pageNumber: number) =>
    fetchApi<{ status: string }>('/tracking/pdf-page-view/', { method: 'POST', body: { magazine_id: magazineId, page_number: pageNumber } }),
  trackVideoPlay: (videoId: string, articleId?: string, title?: string) =>
    fetchApi<{ status: string }>('/tracking/video-view/', { method: 'POST', body: { video_id: videoId, article_id: articleId, title } }),
};

// Homepage Sections API
export const homepageApi = {
  list: (params?: { admin?: boolean }) =>
    fetchApi<any[] | { results: any[] }>('/homepage-sections/', { params: params?.admin ? { admin: 'true' } : undefined }),
  get: (id: string) =>
    fetchApi<any>(`/homepage-sections/${id}/`),
  create: (data: any) =>
    fetchApi<any>('/homepage-sections/', {
      method: 'POST',
      body: data,
    }),
  update: (id: string, data: any) =>
    fetchApi<any>(`/homepage-sections/${id}/`, {
      method: 'PATCH',
      body: data,
    }),
  delete: (id: string) =>
    fetchApi<any>(`/homepage-sections/${id}/`, {
      method: 'DELETE',
    }),
  reorder: (orders: { id: string; sort_order: number }[]) =>
    fetchApi<any>('/homepage-sections/reorder/', {
      method: 'POST',
      body: { orders },
    }),
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return fetchApi<{ image_url: string }>('/admin/upload-image/', {
      method: 'POST',
      body: formData,
    });
  },
};

export type { ApiOptions };
