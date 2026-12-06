import type { Task, TaskPriority, TaskStats, TaskStatus } from '../types/task';

export const STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: 'To Do',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Done',
  CANCELLED: 'Cancelled',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  URGENT: 'Urgent',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
};

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export function isTaskOverdue(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  if (!task.dueDate) return false;
  if (task.status === 'COMPLETED' || task.status === 'CANCELLED') return false;
  const today = new Date().toISOString().slice(0, 10);
  return task.dueDate < today;
}

export function formatDueDate(dueDate: string | null): string {
  if (!dueDate) return 'No due date';
  const [year, month, day] = dueDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function computeTaskStats(tasks: Task[]): TaskStats {
  const byStatus: Record<TaskStatus, number> = {
    PENDING: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };

  const byPriority: Record<TaskPriority, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    URGENT: 0,
  };

  let overdueCount = 0;

  for (const task of tasks) {
    byStatus[task.status] = (byStatus[task.status] ?? 0) + 1;
    byPriority[task.priority] = (byPriority[task.priority] ?? 0) + 1;
    if (isTaskOverdue(task)) {
      overdueCount += 1;
    }
  }

  const total = tasks.length;
  const completed = byStatus.COMPLETED;
  const completionRate =
    total === 0 ? 0 : Math.round(((completed * 1000) / total)) / 10;

  return {
    total,
    byStatus,
    byPriority,
    completionRate,
    overdueCount,
  };
}

export function getCategoryStyle(category: string | null): string {
  if (!category) return 'bg-slate-800/80 text-slate-300 border-slate-700/80';
  const key = category.toLowerCase();
  if (key.includes('data')) return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25';
  if (key.includes('sec')) return 'bg-rose-500/10 text-rose-300 border-rose-500/25';
  if (key.includes('arch')) return 'bg-violet-500/10 text-violet-300 border-violet-500/25';
  if (key.includes('api')) return 'bg-sky-500/10 text-sky-300 border-sky-500/25';
  if (key.includes('dev')) return 'bg-amber-500/10 text-amber-300 border-amber-500/25';
  if (key.includes('obs')) return 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25';
  if (key.includes('test')) return 'bg-teal-500/10 text-teal-300 border-teal-500/25';
  if (key.includes('perf')) return 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25';
  return 'bg-slate-800/80 text-slate-300 border-slate-700/80';
}

export function getPriorityBadgeStyle(priority: TaskPriority): {
  pill: string;
  dot: string;
} {
  switch (priority) {
    case 'URGENT':
      return {
        pill: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
        dot: 'bg-rose-400',
      };
    case 'HIGH':
      return {
        pill: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
        dot: 'bg-amber-400',
      };
    case 'MEDIUM':
      return {
        pill: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
        dot: 'bg-sky-400',
      };
    case 'LOW':
      return {
        pill: 'bg-slate-800/80 text-slate-400 border-slate-700/70',
        dot: 'bg-slate-400',
      };
  }
}
