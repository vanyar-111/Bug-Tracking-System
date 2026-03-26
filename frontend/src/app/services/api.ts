// ============================================================
// api.ts — centralized fetch layer
// All calls to Flask go through here. JWT is auto-attached.
// ============================================================

const BASE_URL = 'http://localhost:5000/api';

// ── Token helpers ────────────────────────────────────────────
export const getToken = (): string | null => localStorage.getItem('token');
export const setToken = (token: string)   => localStorage.setItem('token', token);
export const removeToken = ()             => localStorage.removeItem('token');

// ── Core fetch wrapper ───────────────────────────────────────
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data as T;
}

// ============================================================
// AUTH
// ============================================================
export const authAPI = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string, role: string) =>
    request<{ token: string; user: User; message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role: role.toLowerCase() }),
    }),

  me: () => request<{ user: User }>('/auth/me'),
};

// ============================================================
// USERS
// ============================================================
export const usersAPI = {
  getAll: () => request<User[]>('/users'),
};

// ============================================================
// BUGS
// ============================================================
export const bugsAPI = {
  getAll: (filters?: { status?: string; priority?: string; search?: string }) => {
    const params = new URLSearchParams();
    if (filters?.status)   params.append('status',   filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.search)   params.append('search',   filters.search);
    const query = params.toString() ? `?${params.toString()}` : '';
    return request<Bug[]>(`/bugs${query}`);
  },

  getOne: (bugId: string) =>
    request<{ bug: Bug; comments: Comment[]; history: TimelineEvent[]; developers: User[] }>(
      `/bugs/${bugId}`
    ),

  create: (bugData: {
    title: string;
    description: string;
    severity: string;
    priority: string;
    module: string;
    stepsToReproduce?: string;
  }) =>
    request<{ message: string; bug: Bug }>('/bugs', {
      method: 'POST',
      body: JSON.stringify(bugData),
    }),

  assign: (bugId: string, developerId: string) =>
    request<{ message: string }>(`/bugs/${bugId}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ developer_id: developerId }),
    }),

  updateStatus: (bugId: string, status: string) =>
    request<{ message: string }>(`/bugs/${bugId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

// ============================================================
// COMMENTS
// ============================================================
export const commentsAPI = {
  add: (bugId: string, text: string) =>
    request<{ message: string; comment: Comment }>(`/bugs/${bugId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
};

// ============================================================
// DASHBOARD
// ============================================================
export const dashboardAPI = {
  get: () =>
    request<{ stats: DashboardStats; recentBugs: Bug[] }>('/dashboard'),
};

// ============================================================
// TYPES  (mirrors your existing mockData.ts types)
// ============================================================
export type UserRole = 'Admin' | 'Developer' | 'Tester';
export type BugStatus = 'Open' | 'Assigned' | 'In Progress' | 'Fixed' | 'Closed';
export type Severity  = 'Critical' | 'High' | 'Medium' | 'Low';
export type Priority  = 'Urgent' | 'High' | 'Medium' | 'Low';
export type Module    = 'Authentication' | 'Dashboard' | 'Reports' | 'Notifications' | 'User Management' | 'Other';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Bug {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  priority: Priority;
  status: BugStatus;
  module: Module;
  reported_by: string;
  assigned_to: string | null;
  reporter_name?: string;
  assignee_name?: string;
  created_at: string;
  updated_at: string;
  reopen_count: number;
  steps_to_reproduce?: string;
}

export interface Comment {
  id: string;
  bug_id: string;
  user_id: string;
  user_name: string;
  comment: string;
  created_at: string;
}

export interface TimelineEvent {
  id: string;
  bug_id: string;
  changed_by: string;
  user_name: string;
  field_changed: string;
  old_value: string | null;
  new_value: string;
  changed_at: string;
}

export interface DashboardStats {
  // Admin
  total?: number;
  open?: number;
  inProgress?: number;
  closed?: number;
  // Developer
  fixed?: number;
  // Tester
  reported?: number;
  pendingRetest?: number;
}