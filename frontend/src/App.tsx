import { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { ApiExplorerDrawer } from './components/ApiExplorerDrawer';
import { AuthModal } from './components/AuthModal';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { KanbanBoard } from './components/KanbanBoard';
import { KpiBar } from './components/KpiBar';
import { TaskModal } from './components/TaskModal';
import { TaskTable } from './components/TaskTable';
import {
  checkHealth,
  clearAuthSession,
  createTask,
  deleteTask,
  fetchAllDemoCategories,
  fetchTasks,
  fetchTaskStats,
  getStoredToken,
  getStoredUser,
  IS_LIVE_API,
  resetDemoTasks,
  subscribeApiLogs,
  updateTask,
} from './services/taskApi';
import type {
  ApiLogEntry,
  AuthResponse,
  AuthUser,
  HealthResponse,
  Task,
  TaskFilters,
  TaskRequest,
  TaskStats,
  TaskStatus,
  ViewMode,
} from './types/task';

const DEFAULT_FILTERS: TaskFilters = {
  q: '',
  status: 'ALL',
  priority: 'ALL',
  category: 'ALL',
  sortBy: 'createdAt',
  direction: 'DESC',
};

const EMPTY_STATS: TaskStats = {
  total: 0,
  byStatus: { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0, CANCELLED: 0 },
  byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
  completionRate: 0,
  overdueCount: 0,
};

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>(EMPTY_STATS);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [logs, setLogs] = useState<ApiLogEntry[]>([]);
  const [isApiDrawerOpen, setIsApiDrawerOpen] = useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(
    () => IS_LIVE_API && !getStoredToken()
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  }, []);

  // Subscribe to API request log stream
  useEffect(() => {
    return subscribeApiLogs((entry) => {
      setLogs((prev) => [entry, ...prev].slice(0, 50));
    });
  }, []);

  // Check backend health once on mount
  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch(() => {
        setHealth(null);
      });
  }, []);

  const refreshData = useCallback(
    async (activeFilters: TaskFilters) => {
      if (IS_LIVE_API && !getStoredToken()) {
        setLoading(false);
        return;
      }

      setErrorBanner(null);
      try {
        const [taskList, taskStats] = await Promise.all([
          fetchTasks(activeFilters),
          fetchTaskStats(),
        ]);
        setTasks(taskList);
        setStats(taskStats);

        if (IS_LIVE_API) {
          const derived = Array.from(
            new Set(
              taskList
                .map((t) => t.category)
                .filter((c): c is string => Boolean(c && c.trim()))
            )
          ).sort();
          setCategories((prev) => Array.from(new Set([...prev, ...derived])).sort());
        } else {
          const allCats = await fetchAllDemoCategories();
          setCategories(allCats);
        }
      } catch (err) {
        setErrorBanner(
          err instanceof Error ? err.message : 'Unable to load tasks'
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void refreshData(filters);
  }, [filters, refreshData]);

  const handleChangeFilters = useCallback((patch: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const handleOpenCreate = useCallback(() => {
    if (IS_LIVE_API && !getStoredToken()) {
      setIsAuthModalOpen(true);
      return;
    }
    setEditingTask(null);
    setIsTaskModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const handleSaveTask = useCallback(
    async (payload: TaskRequest) => {
      setIsSubmitting(true);
      try {
        if (editingTask) {
          await updateTask(editingTask.id, payload);
          showToast(`Updated TSK-${editingTask.id}`);
        } else {
          const created = await createTask(payload);
          showToast(`Created TSK-${created.id}`);
        }
        await refreshData(filters);
      } finally {
        setIsSubmitting(false);
      }
    },
    [editingTask, filters, refreshData, showToast]
  );

  const handleMoveStatus = useCallback(
    async (task: Task, nextStatus: TaskStatus) => {
      if (task.status === nextStatus) return;
      try {
        await updateTask(task.id, {
          title: task.title,
          description: task.description ?? '',
          status: nextStatus,
          priority: task.priority,
          category: task.category ?? '',
          dueDate: task.dueDate,
        });
        await refreshData(filters);
        showToast(`Moved TSK-${task.id} to ${nextStatus.replace('_', ' ')}`);
      } catch (err) {
        setErrorBanner(
          err instanceof Error ? err.message : 'Failed to update task status'
        );
      }
    },
    [filters, refreshData, showToast]
  );

  const handleDeleteTask = useCallback(
    async (task: Task) => {
      try {
        await deleteTask(task.id);
        await refreshData(filters);
        showToast(`Deleted TSK-${task.id}`);
      } catch (err) {
        setErrorBanner(
          err instanceof Error ? err.message : 'Failed to delete task'
        );
      }
    },
    [filters, refreshData, showToast]
  );

  const handleResetDemo = useCallback(async () => {
    resetDemoTasks();
    setFilters(DEFAULT_FILTERS);
    await refreshData(DEFAULT_FILTERS);
    showToast('Demo workspace restored to 8 seeded engineering tasks');
  }, [refreshData, showToast]);

  const handleAuthenticated = useCallback(
    (auth: AuthResponse) => {
      setUser(auth.user);
      void refreshData(filters);
      showToast(`Signed in as ${auth.user.name}`);
    },
    [filters, refreshData, showToast]
  );

  const handleLogout = useCallback(() => {
    clearAuthSession();
    setUser(null);
    setTasks([]);
    setStats(EMPTY_STATS);
    setIsAuthModalOpen(true);
  }, []);

  const needsLiveAuth = useMemo(
    () => IS_LIVE_API && !getStoredToken() && !user,
    [user]
  );

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <Header
        health={health}
        logCount={logs.length}
        isApiDrawerOpen={isApiDrawerOpen}
        onToggleApiDrawer={() => setIsApiDrawerOpen((open) => !open)}
        onNewTask={handleOpenCreate}
        onResetDemo={handleResetDemo}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 py-5 sm:px-6">
        {/* Subtle Sandbox Banner in Demo Mode */}
        {!IS_LIVE_API && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>
                <strong className="font-semibold text-emerald-300">
                  Interactive Demo Mode:
                </strong>{' '}
                Zero signup required. Edits persist in your browser while the{' '}
                <button
                  type="button"
                  onClick={() => setIsApiDrawerOpen(true)}
                  className="font-mono text-emerald-300 underline decoration-emerald-500/50 underline-offset-2 hover:text-emerald-200"
                >
                  Live API Inspector
                </button>{' '}
                mirrors every Spring Boot REST request.
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              Set VITE_API_URL to connect a live Spring Boot instance
            </span>
          </div>
        )}

        {errorBanner && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
            {errorBanner}
          </div>
        )}

        {needsLiveAuth ? (
          <div className="mx-auto my-16 max-w-md rounded-2xl border border-slate-800 bg-[#0f1623] p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-100">
              Authenticate with Spring Boot API
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Sign in or create an account to obtain a JWT Bearer token and manage
              your tasks against the live PostgreSQL backend.
            </p>
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="mt-5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Sign In / Register
            </button>
          </div>
        ) : (
          <>
            <KpiBar stats={stats} />

            <FilterToolbar
              filters={filters}
              categories={categories}
              viewMode={viewMode}
              resultCount={tasks.length}
              onChangeFilters={handleChangeFilters}
              onClearFilters={handleClearFilters}
              onChangeViewMode={setViewMode}
            />

            {loading ? (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-xl border border-slate-800/70 bg-slate-900/50"
                  />
                ))}
              </div>
            ) : viewMode === 'kanban' ? (
              <KanbanBoard
                tasks={tasks}
                onMoveStatus={handleMoveStatus}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteTask}
              />
            ) : (
              <TaskTable
                tasks={tasks}
                onMoveStatus={handleMoveStatus}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteTask}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-800/70 bg-[#070b12]/80 px-4 py-3 text-xs text-slate-500 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <span>
            TaskFlow · Full-Stack Portfolio Showcase by{' '}
            <span className="text-slate-300">Cezar Novaes</span>
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            Java 21 · Spring Boot 3.5 · Spring Security JWT · PostgreSQL 16 · React + TypeScript
          </span>
        </div>
      </footer>

      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        isSubmitting={isSubmitting}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleSaveTask}
      />

      <ApiExplorerDrawer
        isOpen={isApiDrawerOpen}
        logs={logs}
        onClose={() => setIsApiDrawerOpen(false)}
        onClearLogs={() => setLogs([])}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 rounded-lg border border-emerald-500/35 bg-slate-950/95 px-3.5 py-2 text-xs font-medium text-emerald-300 shadow-lg shadow-black/60"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
