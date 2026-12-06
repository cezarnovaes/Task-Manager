import {
  Activity,
  BookOpen,
  CheckCircle2,
  Code2,
  LogOut,
  Plus,
  RotateCcw,
  Terminal,
  User as UserIcon,
} from 'lucide-react';
import type { AuthUser, HealthResponse } from '../types/task';
import { GITHUB_URL, IS_LIVE_API, SWAGGER_URL } from '../services/taskApi';

interface HeaderProps {
  health: HealthResponse | null;
  logCount: number;
  isApiDrawerOpen: boolean;
  onToggleApiDrawer: () => void;
  onNewTask: () => void;
  onResetDemo: () => void;
  user: AuthUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function Header({
  health,
  logCount,
  isApiDrawerOpen,
  onToggleApiDrawer,
  onNewTask,
  onResetDemo,
  user,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand & Runtime Pill */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-inner shadow-emerald-500/10">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
                TaskFlow
              </h1>
              <span className="hidden rounded-md border border-slate-800 bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline-block">
                Java 21 · Spring Boot 3.5
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    health?.status === 'UP'
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                      : 'bg-amber-400'
                  }`}
                />
                {IS_LIVE_API ? 'Live REST API' : 'Interactive Demo Sandbox'}
              </span>
              {health && (
                <span className="hidden font-mono text-[11px] text-slate-500 md:inline">
                  · /api/health {health.status} (JDK {health.javaVersion})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={SWAGGER_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100 lg:inline-flex"
            title="Open Swagger / OpenAPI 3 Documentation"
          >
            <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
            Swagger UI
          </a>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100 sm:inline-flex"
            title="View Repository on GitHub"
          >
            <Code2 className="h-3.5 w-3.5 text-slate-400" />
            GitHub
          </a>

          <button
            type="button"
            onClick={onToggleApiDrawer}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              isApiDrawerOpen
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>API Log</span>
            <span className="rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
              {logCount}
            </span>
          </button>

          {!IS_LIVE_API ? (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100"
              title="Restore the 8 default engineering tasks"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          ) : user ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-300">
              <UserIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span className="max-w-[110px] truncate">{user.name}</span>
              <button
                type="button"
                onClick={onLogout}
                className="ml-1 text-slate-500 hover:text-rose-400"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={onNewTask}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>New Task</span>
          </button>
        </div>
      </div>
    </header>
  );
}
