export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  category: string | null;
  dueDate: string | null; // ISO YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
  userId: number;
}

export interface TaskRequest {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  dueDate: string | null;
}

export interface TaskStats {
  total: number;
  byStatus: Record<TaskStatus, number>;
  byPriority: Record<TaskPriority, number>;
  completionRate: number;
  overdueCount: number;
}

export interface HealthResponse {
  status: string;
  service: string;
  javaVersion: string;
  timestamp: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  user: AuthUser;
}

export type SortField = 'createdAt' | 'dueDate' | 'priority' | 'title';
export type SortDirection = 'ASC' | 'DESC';

export interface TaskFilters {
  q: string;
  status: TaskStatus | 'ALL';
  priority: TaskPriority | 'ALL';
  category: string;
  sortBy: SortField;
  direction: SortDirection;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface ApiLogEntry {
  id: string;
  timestamp: string;
  method: HttpMethod;
  endpoint: string;
  status: number;
  statusText: string;
  latencyMs: number;
  requestBody?: unknown;
  responseBody?: unknown;
  mode: 'demo' | 'live';
}

export type ViewMode = 'kanban' | 'list';
