// Thin API client. Token in localStorage for the starter; move to httpOnly
// cookies for production hardening.

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function setToken(t: string) {
  localStorage.setItem("token", t);
}

export function clearToken() {
  localStorage.removeItem("token");
}

export function getAdminToken(): string | null {
  return localStorage.getItem("admin_token");
}

export function setAdminToken(t: string) {
  localStorage.setItem("admin_token", t);
}

export function clearAdminToken() {
  localStorage.removeItem("admin_token");
}

async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();

  const isFormData = options.body instanceof FormData;
  const headers: HeadersInit = {
    ...(!isFormData && options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    if (res.status === 401 && !path.includes("/admin/login")) {
      clearAdminToken();
      window.location.href = "/admin/login";
    }
    const detail = await res.json().catch(() => ({}));
    throw new Error((detail as any).detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();

  const isFormData = options.body instanceof FormData;
  const headers: HeadersInit = {
    ...(!isFormData && options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    const isAuthAttempt = path.startsWith("/auth/login") || path.startsWith("/auth/google");
    if (res.status === 401 && !isAuthAttempt) {
      clearToken();
      if (window.location.pathname !== "/login" && window.location.pathname !== "/") {
        window.location.href = "/login";
      }
    }
    const detail = await res.json().catch(() => ({}));
    throw new Error((detail as any).detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  register: (data: any) =>
    request<{ access_token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  login: (data: any) =>
    request<{ access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  googleLogin: (data: { credential: string }) =>
    request<{ access_token: string }>("/auth/google", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getPublicAuthConfig: () =>
    request<{ google_client_id: string; is_google_auth_enabled: boolean }>("/auth/public-config"),
  me: () => request<any>("/auth/me"),

  listConnectors: (orgId: number) => request<any[]>(`/connectors?org_id=${orgId}`),
  authorizeConnector: (platform: string, orgId: number) =>
    request<{ redirect_url: string }>(`/connectors/${platform}/authorize?org_id=${orgId}`),
  disconnect: (accountId: number) =>
    request<any>(`/connectors/${accountId}`, { method: "DELETE" }),

  uploadMedia: (file: File, onProgress?: (percent: number) => void): Promise<{ url: string }> => {
    return new Promise((resolve, reject) => {
      const token = getToken();
      const xhr = new XMLHttpRequest();

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (e) {
            reject(new Error("Invalid JSON response"));
          }
        } else {
          try {
            const error = JSON.parse(xhr.responseText);
            reject(new Error(error.detail || "Upload failed"));
          } catch (e) {
            reject(new Error("Upload failed"));
          }
        }
      };

      xhr.onerror = () => reject(new Error("Network error"));

      xhr.open("POST", `${BASE}/media/upload`);
      if (token) {
        xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      }

      const formData = new FormData();
      formData.append("file", file);
      xhr.send(formData);
    });
  },

  generateCaption: (data: any) =>
    request<{ caption: string }>("/ai/caption", { method: "POST", body: JSON.stringify(data) }),
  generateHashtags: (data: any) =>
    request<{ hashtags: string[] }>("/ai/hashtags", { method: "POST", body: JSON.stringify(data) }),
  autoFill: (data: any) =>
    request<{ caption: string, hashtags: string[] }>("/ai/auto_fill", { method: "POST", body: JSON.stringify(data) }),
  analyzeAccount: (data: any) =>
    request<any>("/ai/analyze", { method: "POST", body: JSON.stringify(data) }),

  listPosts: (orgId: number) => request<any[]>(`/posts?org_id=${orgId}`),
  createPost: (data: any) =>
    request<any>("/posts", { method: "POST", body: JSON.stringify(data) }),
  deletePost: (postId: number) =>
    request<any>(`/posts/${postId}`, { method: "DELETE" }),

  analyticsSummary: (orgId: number) => request<any>(`/analytics/summary?org_id=${orgId}`),
  accountBreakdown: (accountId: number, orgId: number, days: number = 7) =>
    request<any>(`/analytics/accounts/${accountId}/breakdown?org_id=${orgId}&days=${days}`),
  accountSuggestions: (accountId: number, orgId: number, days: number = 7) =>
    request<any>(`/analytics/accounts/${accountId}/suggestions?org_id=${orgId}&days=${days}`, {
      method: "POST",
    }),
  postTrends: (accountId: number, postTargetId: number, orgId: number) =>
    request<any>(`/analytics/accounts/${accountId}/posts/${postTargetId}/trends?org_id=${orgId}`),
  postSuggestions: (accountId: number, postTargetId: number, orgId: number) =>
    request<any>(
      `/analytics/accounts/${accountId}/posts/${postTargetId}/suggestions?org_id=${orgId}`,
      { method: "POST" }
    ),
};

export const adminApi = {
  login: (data: { email: string; password: string }) =>
    adminRequest<{ access_token: string; user: any }>("/admin/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  me: () => adminRequest<any>("/admin/me"),
  changePassword: (data: { current_password: string; new_password: string }) =>
    adminRequest<{ message: string }>("/admin/change-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  health: async (): Promise<{ api: boolean; database: boolean }> => {
    const token = getAdminToken();
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${BASE}/admin/health`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        signal: controller.signal,
      });
      if (!res.ok) {
        return { api: false, database: false };
      }
      const data = await res.json();
      return {
        api: Boolean(data?.api),
        database: Boolean(data?.database),
      };
    } catch {
      return { api: false, database: false };
    } finally {
      window.clearTimeout(timeoutId);
    }
  },
  overview: () => adminRequest<any>("/admin/overview"),
  listUsers: (params?: { search?: string; limit?: number; skip?: number }) => {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.limit !== undefined) query.append("limit", String(params.limit));
    if (params?.skip !== undefined) query.append("skip", String(params.skip));
    const qs = query.toString();
    return adminRequest<{ total: number; items: any[] }>(`/admin/users${qs ? `?${qs}` : ""}`);
  },
  toggleUserStatus: (userId: number, is_active: boolean) =>
    adminRequest<any>(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ is_active }),
    }),
  resetUserPassword: (userId: number, new_password: string) =>
    adminRequest<any>(`/admin/users/${userId}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ new_password }),
    }),
  deleteUser: (userId: number) =>
    adminRequest<any>(`/admin/users/${userId}`, { method: "DELETE" }),
  listPosts: (params?: { status?: string; user_id?: number; search?: string; limit?: number; skip?: number }) => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== "all") query.append("status", params.status);
    if (params?.user_id) query.append("user_id", String(params.user_id));
    if (params?.search) query.append("search", params.search);
    if (params?.limit !== undefined) query.append("limit", String(params.limit));
    if (params?.skip !== undefined) query.append("skip", String(params.skip));
    const qs = query.toString();
    return adminRequest<{ total: number; items: any[] }>(`/admin/posts${qs ? `?${qs}` : ""}`);
  },
  retryTarget: (targetId: number) =>
    adminRequest<any>(`/admin/posts/targets/${targetId}/retry`, { method: "POST" }),
  retryPost: (postId: number) =>
    adminRequest<any>(`/admin/posts/${postId}/retry`, { method: "POST" }),
  deletePost: (postId: number) =>
    adminRequest<any>(`/admin/posts/${postId}`, { method: "DELETE" }),
  listSocialAccounts: (params?: { platform?: string; status?: string; search?: string; limit?: number; skip?: number }) => {
    const query = new URLSearchParams();
    if (params?.platform && params.platform !== "all") query.append("platform", params.platform);
    if (params?.status && params.status !== "all") query.append("status", params.status);
    if (params?.search) query.append("search", params.search);
    if (params?.limit !== undefined) query.append("limit", String(params.limit));
    if (params?.skip !== undefined) query.append("skip", String(params.skip));
    const qs = query.toString();
    return adminRequest<{ total: number; items: any[] }>(`/admin/social-accounts${qs ? `?${qs}` : ""}`);
  },
  deleteSocialAccount: (accountId: number) =>
    adminRequest<any>(`/admin/social-accounts/${accountId}`, { method: "DELETE" }),
  getLLMConfig: () => adminRequest<any>("/admin/llm/status"),
  getLLMStatus: () => adminRequest<any>("/admin/llm/status"),
  testLLMConnection: (data: { provider: string; model: string; api_key?: string; base_url?: string }) =>
    adminRequest<any>("/admin/llm/test-connection", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  connectLLM: (data: { provider: string; model: string; api_key?: string; base_url?: string }) =>
    adminRequest<any>("/admin/llm/connect", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  disconnectLLM: () =>
    adminRequest<any>("/admin/llm/disconnect", {
      method: "POST",
    }),
  deleteLLMConnection: (connId: number) =>
    adminRequest<any>(`/admin/llm/connections/${connId}`, {
      method: "DELETE",
    }),
  getPlatformConfigs: () =>
    adminRequest<any[]>("/admin/platforms/configs"),
  updatePlatformConfig: (
    platform: string,
    data: {
      client_id: string;
      client_secret?: string;
      redirect_uri?: string;
      extra?: any;
      is_active?: boolean;
    }
  ) =>
    adminRequest<any>(`/admin/platforms/configs/${platform}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  togglePlatformConfig: (platform: string) =>
    adminRequest<any>(`/admin/platforms/configs/${platform}/toggle`, {
      method: "POST",
    }),
  testPlatformConfig: (platform: string) =>
    adminRequest<any>(`/admin/platforms/configs/${platform}/test`, {
      method: "POST",
    }),
};
