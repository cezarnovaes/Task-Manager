import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  TrendingUp,
} from 'lucide-react';
import type { TaskStats } from '../types/task';

interface KpiBarProps {
  stats: TaskStats;
}

export function KpiBar({ stats }: KpiBarProps) {
  const highPriorityCount =
    (stats.byPriority.HIGH ?? 0) + (stats.byPriority.URGENT ?? 0);

  return (
    <section
      aria-label="Task analytics overview"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      {/* Total Tasks */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0f1623]/90 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Total Tasks</span>
          <Layers className="h-3.5 w-3.5 text-slate-500" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold text-slate-100">
            {stats.total}
          </span>
          <span className="text-[11px] text-slate-500">
            {stats.byStatus.PENDING} to do
          </span>
        </div>
      </div>

      {/* In Progress */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0f1623]/90 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>In Progress</span>
          <Clock className="h-3.5 w-3.5 text-sky-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold text-sky-300">
            {stats.byStatus.IN_PROGRESS}
          </span>
          <span className="text-[11px] text-slate-500">active</span>
        </div>
      </div>

      {/* Completed */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0f1623]/90 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Completed</span>
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold text-emerald-400">
            {stats.byStatus.COMPLETED}
          </span>
          <span className="text-[11px] text-slate-500">shipped</span>
        </div>
      </div>

      {/* High / Urgent Priority */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0f1623]/90 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>High Priority</span>
          <Flame className="h-3.5 w-3.5 text-amber-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold text-amber-300">
            {highPriorityCount}
          </span>
          <span className="text-[11px] text-slate-500">
            {stats.byPriority.URGENT} urgent
          </span>
        </div>
      </div>

      {/* Completion Rate */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0f1623]/90 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Completion</span>
          <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="font-mono text-2xl font-semibold text-slate-100">
            {stats.completionRate.toFixed(1)}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, stats.completionRate))}%` }}
          />
        </div>
      </div>

      {/* Overdue */}
      <div
        className={`rounded-xl border p-3.5 transition ${
          stats.overdueCount > 0
            ? 'border-rose-500/35 bg-rose-950/20'
            : 'border-slate-800/80 bg-[#0f1623]/90'
        }`}
      >
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Overdue</span>
          <AlertTriangle
            className={`h-3.5 w-3.5 ${
              stats.overdueCount > 0 ? 'text-rose-400' : 'text-slate-500'
            }`}
          />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            className={`font-mono text-2xl font-semibold ${
              stats.overdueCount > 0 ? 'text-rose-400' : 'text-slate-300'
            }`}
          >
            {stats.overdueCount}
          </span>
          <span className="text-[11px] text-slate-500">
            {stats.overdueCount > 0 ? 'needs action' : 'on track'}
          </span>
        </div>
      </div>
    </section>
  );
}
