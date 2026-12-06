import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { Task, TaskStatus } from '../types/task';
import {
  formatDueDate,
  getCategoryStyle,
  getPriorityBadgeStyle,
  isTaskOverdue,
  PRIORITY_LABELS,
} from '../utils/taskHelpers';

interface KanbanBoardProps {
  tasks: Task[];
  onMoveStatus: (task: Task, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const COLUMNS: Array<{
  status: TaskStatus;
  title: string;
  accent: string;
  dot: string;
}> = [
  {
    status: 'PENDING',
    title: 'To Do',
    accent: 'border-t-slate-500/70',
    dot: 'bg-slate-400',
  },
  {
    status: 'IN_PROGRESS',
    title: 'In Progress',
    accent: 'border-t-sky-500/80',
    dot: 'bg-sky-400',
  },
  {
    status: 'COMPLETED',
    title: 'Done',
    accent: 'border-t-emerald-500/80',
    dot: 'bg-emerald-400',
  },
];

export function KanbanBoard({
  tasks,
  onMoveStatus,
  onEdit,
  onDelete,
}: KanbanBoardProps) {
  const cancelledTasks = tasks.filter((t) => t.status === 'CANCELLED');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.status);
          return (
            <div
              key={col.status}
              className={`flex min-h-[340px] flex-col rounded-xl border border-slate-800/80 border-t-2 ${col.accent} bg-[#0f1623]/75`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-slate-800/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                    {col.title}
                  </h2>
                </div>
                <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  {columnTasks.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex flex-1 flex-col gap-3 p-3">
                {columnTasks.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-800/80 px-4 py-10 text-center text-xs text-slate-500">
                    No tasks in {col.title}
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const overdue = isTaskOverdue(task);
                    const priorityStyle = getPriorityBadgeStyle(task.priority);
                    return (
                      <article
                        key={task.id}
                        className={`group rounded-xl border bg-[#131c2c]/90 p-3.5 shadow-sm transition hover:border-slate-700 hover:bg-[#162033] ${
                          overdue ? 'border-rose-500/35' : 'border-slate-800/90'
                        }`}
                      >
                        {/* Top row: ID + Badges + Actions */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] text-slate-500">
                              TSK-{task.id}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${priorityStyle.pill}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`}
                              />
                              {PRIORITY_LABELS[task.priority]}
                            </span>
                            {task.category && (
                              <span
                                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${getCategoryStyle(
                                  task.category
                                )}`}
                              >
                                {task.category}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 opacity-70 transition group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => onEdit(task)}
                              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                              title="Edit task"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(task)}
                              className="rounded p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                              title="Delete task"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <h3 className="mt-2 text-sm font-medium leading-snug text-slate-100">
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                            {task.description}
                          </p>
                        )}

                        {/* Footer: Due Date + Quick Move Buttons */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2.5">
                          <div
                            className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                              overdue ? 'text-rose-400' : 'text-slate-400'
                            }`}
                          >
                            {overdue ? (
                              <AlertCircle className="h-3 w-3 shrink-0" />
                            ) : (
                              <Calendar className="h-3 w-3 shrink-0 text-slate-500" />
                            )}
                            <span>{formatDueDate(task.dueDate)}</span>
                            {overdue && (
                              <span className="rounded bg-rose-500/15 px-1 py-0.2 text-[10px] font-semibold uppercase tracking-wide text-rose-300">
                                Overdue
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            {col.status === 'PENDING' && (
                              <button
                                type="button"
                                onClick={() => onMoveStatus(task, 'IN_PROGRESS')}
                                className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-[11px] font-medium text-sky-300 transition hover:bg-sky-500/20"
                              >
                                Start
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}

                            {col.status === 'IN_PROGRESS' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onMoveStatus(task, 'PENDING')}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-1.5 py-1 text-[11px] text-slate-300 transition hover:bg-slate-800"
                                  title="Move back to To Do"
                                >
                                  <ArrowLeft className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onMoveStatus(task, 'COMPLETED')}
                                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                                >
                                  <Check className="h-3 w-3" />
                                  Done
                                </button>
                              </>
                            )}

                            {col.status === 'COMPLETED' && (
                              <button
                                type="button"
                                onClick={() => onMoveStatus(task, 'IN_PROGRESS')}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/70 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-800"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Reopen
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cancelled tasks strip (only rendered if cancelled tasks exist) */}
      {cancelledTasks.length > 0 && (
        <div className="rounded-xl border border-slate-800/80 bg-[#0f1623]/60 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Cancelled ({cancelledTasks.length})
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {cancelledTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs"
              >
                <span className="truncate text-slate-400 line-through">
                  TSK-{task.id} · {task.title}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onMoveStatus(task, 'PENDING')}
                    className="rounded border border-slate-700 px-1.5 py-0.5 text-[11px] text-slate-300 hover:bg-slate-800"
                  >
                    Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(task)}
                    className="rounded p-1 text-slate-500 hover:text-rose-400"
                    title="Delete task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
