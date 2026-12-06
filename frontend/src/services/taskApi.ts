import { createSeedTasks } from '../data/seedTasks';
import type {
  ApiLogEntry,
  AuthResponse,
  AuthUser,
  HealthResponse,
  HttpMethod,
  Task,
  TaskFilters,
  TaskRequest,
  TaskStats,
} from '../types/task';
import { computeTaskStats, PRIORITY_WEIGHT } from '../utils/taskHelpers';

const DEMO_STORAGE_KEY = 'taskflow_demo_tasks_v1';
const AUTH_TOKEN_KEY = 'taskflow_jwt_token';
const AUTH_USER_KEY = 'taskflow_auth_user';

export const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';
export const IS_LIVE_API = Boolean(API_BASE_URL);
export const GITHUB_URL =
  (import.meta.env.VITE_GITHUB_URL as string | undefined) ||
  'https://github.com/cezarnovaes/Task-Manager';
export const SWAGGER_URL =
  (import.meta.env.VITE_SWAGGER_URL as string | undefined) ||
  (API_BASE_URL ? `${API_BASE_URL}/swagger-ui.html` : 'https://task-manager-api-2ysn.onrender.com/swagger-ui.html');

type LogListener = (entry: ApiLogEntry) => void;
const logListeners = new Set<LogListener>();

export function subscribeApiLogs(listener: LogListener): () => void {
  logListeners.add(listener);
  return () => {
    logListeners.delete(listener);
  };
}

function emitLog(entry: Omit<ApiLogEntry, 'id' | 'timestamp'>): void {
  const fullEntry: ApiLogEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
  };
  logListeners.forEach((listener) => listener(fullEntry));
}

function simulatedLatency(min = 8, max = 26): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ===========================
// Local Demo Store Helpers
// ===========================

function loadDemoTasks(): Task[] {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedTasks();
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Task[];
    if (!Array.isArray(parsed)) {
      const seeded = createSeedTasks();
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return createSeedTasks();
  }
}

function saveDemoTasks(tasks: Task[]): void {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(tasks));
}

export function resetDemoTasks(): Task[] {
  const seeded = createSeedTasks();
  saveDemoTasks(seeded);
  return seeded;
}

function buildTaskQueryString(filters: TaskFilters): string {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.status !== 'ALL') params.set('status', filters.status);
  if (filters.priority !== 'ALL') params.set('priority', filters.priority);
  if (filters.category !== 'ALL') params.set('category', filters.category);
  params.set('page', '0');
  params.set('size', '50');
  params.set('sortBy', filters.sortBy);
  params.set('direction', filters.direction);
  return `/api/tasks?${params.toString()}`;
}

function filterAndSortDemoTasks(allTasks: Task[], filters: TaskFilters): Task[] {
  const q = filters.q.trim().toLowerCase();
  const filtered = allTasks.filter((task) => {
    if (filters.status !== 'ALL' && task.status !== filters.status) return false;
    if (filters.priority !== 'ALL' && task.priority !== filters.priority) return false;
    if (
      filters.category !== 'ALL' &&
      (task.category ?? '').toLowerCase() !== filters.category.toLowerCase()
    ) {
      return false;
    }
    if (q) {
      const hay = `${task.title} ${task.description ?? ''} ${task.category ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const dir = filters.direction === 'ASC' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'title':
        return a.title.localeCompare(b.title) * dir;
      case 'priority':
        return (PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]) * dir;
      case 'dueDate': {
        const da = a.dueDate ?? '9999-12-31';
        const db = b.dueDate ?? '9999-12-31';
        return da.localeCompare(db) * dir;
      }
      case 'createdAt':
      default:
        return a.createdAt.localeCompare(b.createdAt) * dir;
    }
  });
}

// ===========================
// Auth Session Helpers (Live API Mode)
// ===========================

export function getStoredToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

function saveAuthSession(auth: AuthResponse): void {
  localStorage.setItem(AUTH_TOKEN_KEY, auth.token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(auth.user));
}

async function liveRequest<T>(
  method: HttpMethod,
  endpoint: string,
  body?: unknown,
  authenticated = true
): Promise<T> {
  const started = performance.now();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authenticated) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - started));
  let parsed: unknown = null;
  if (response.status !== 204) {
    const text = await response.text();
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }
  }

  emitLog({
    method,
    endpoint,
    status: response.status,
    statusText: response.statusText || (response.ok ? 'OK' : 'Error'),
    latencyMs,
    requestBody: body,
    responseBody: parsed,
    mode: 'live',
  });

  if (!response.ok) {
    const message =
      (parsed as { message?: string; error?: string } | null)?.message ||
      (parsed as { error?: string } | null)?.error ||
      `Request failed with HTTP ${response.status}`;
    throw new Error(message);
  }

  return parsed as T;
}

// ===========================
// Public API Client
// ===========================

export async function checkHealth(): Promise<HealthResponse> {
  if (IS_LIVE_API) {
    return liveRequest<HealthResponse>('GET', '/api/health', undefined, false);
  }
  const response: HealthResponse = {
    status: 'UP',
    service: 'task-manager-api',
    javaVersion: '21.0.10',
    timestamp: new Date().toISOString(),
  };
  emitLog({
    method: 'GET',
    endpoint: '/api/health',
    status: 200,
    statusText: 'OK',
    latencyMs: simulatedLatency(4, 11),
    responseBody: response,
    mode: 'demo',
  });
  return response;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const response = await liveRequest<AuthResponse>(
    'POST',
    '/api/auth/login',
    { email, password },
    false
  );
  saveAuthSession(response);
  return response;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await liveRequest<AuthResponse>(
    'POST',
    '/api/auth/register',
    { name, email, password },
    false
  );
  saveAuthSession(response);
  return response;
}

export async function fetchTasks(filters: TaskFilters): Promise<Task[]> {
  const endpoint = buildTaskQueryString(filters);

  if (IS_LIVE_API) {
    const page = await liveRequest<{ content: Task[] }>('GET', endpoint);
    return page.content ?? [];
  }

  const all = loadDemoTasks();
  const filtered = filterAndSortDemoTasks(all, filters);
  emitLog({
    method: 'GET',
    endpoint,
    status: 200,
    statusText: 'OK',
    latencyMs: simulatedLatency(9, 22),
    responseBody: {
      content: filtered,
      totalElements: filtered.length,
      totalPages: 1,
      number: 0,
      size: 50,
    },
    mode: 'demo',
  });
  return filtered;
}

export async function fetchAllDemoCategories(): Promise<string[]> {
  if (IS_LIVE_API) return [];
  const all = loadDemoTasks();
  return Array.from(
    new Set(all.map((t) => t.category).filter((c): c is string => Boolean(c && c.trim())))
  ).sort();
}

export async function fetchTaskStats(): Promise<TaskStats> {
  if (IS_LIVE_API) {
    return liveRequest<TaskStats>('GET', '/api/tasks/stats');
  }

  const all = loadDemoTasks();
  const stats = computeTaskStats(all);
  emitLog({
    method: 'GET',
    endpoint: '/api/tasks/stats',
    status: 200,
    statusText: 'OK',
    latencyMs: simulatedLatency(6, 15),
    responseBody: stats,
    mode: 'demo',
  });
  return stats;
}

export async function createTask(payload: TaskRequest): Promise<Task> {
  const body = {
    title: payload.title.trim(),
    description: payload.description.trim() || null,
    status: payload.status,
    priority: payload.priority,
    category: payload.category.trim() || null,
    dueDate: payload.dueDate || null,
  };

  if (IS_LIVE_API) {
    return liveRequest<Task>('POST', '/api/tasks', body);
  }

  const all = loadDemoTasks();
  const nextId = all.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const now = new Date().toISOString();
  const created: Task = {
    id: nextId,
    title: body.title,
    description: body.description,
    status: body.status,
    priority: body.priority,
    category: body.category,
    dueDate: body.dueDate,
    createdAt: now,
    updatedAt: now,
    userId: 1,
  };
  saveDemoTasks([created, ...all]);
  emitLog({
    method: 'POST',
    endpoint: '/api/tasks',
    status: 201,
    statusText: 'Created',
    latencyMs: simulatedLatency(12, 28),
    requestBody: body,
    responseBody: created,
    mode: 'demo',
  });
  return created;
}

export async function updateTask(id: number, payload: TaskRequest): Promise<Task> {
  const body = {
    title: payload.title.trim(),
    description: payload.description.trim() || null,
    status: payload.status,
    priority: payload.priority,
    category: payload.category.trim() || null,
    dueDate: payload.dueDate || null,
  };

  if (IS_LIVE_API) {
    return liveRequest<Task>('PUT', `/api/tasks/${id}`, body);
  }

  const all = loadDemoTasks();
  let updatedTask: Task | null = null;
  const next = all.map((task) => {
    if (task.id !== id) return task;
    updatedTask = {
      ...task,
      title: body.title,
      description: body.description,
      status: body.status,
      priority: body.priority,
      category: body.category,
      dueDate: body.dueDate,
      updatedAt: new Date().toISOString(),
    };
    return updatedTask;
  });

  if (!updatedTask) {
    throw new Error('Task not found');
  }

  saveDemoTasks(next);
  emitLog({
    method: 'PUT',
    endpoint: `/api/tasks/${id}`,
    status: 200,
    statusText: 'OK',
    latencyMs: simulatedLatency(10, 24),
    requestBody: body,
    responseBody: updatedTask,
    mode: 'demo',
  });
  return updatedTask;
}

export async function deleteTask(id: number): Promise<void> {
  if (IS_LIVE_API) {
    await liveRequest<void>('DELETE', `/api/tasks/${id}`);
    return;
  }

  const all = loadDemoTasks();
  saveDemoTasks(all.filter((task) => task.id !== id));
  emitLog({
    method: 'DELETE',
    endpoint: `/api/tasks/${id}`,
    status: 204,
    statusText: 'No Content',
    latencyMs: simulatedLatency(8, 19),
    mode: 'demo',
  });
}
