import { AlertCircle, Calendar, Pencil, Trash2 } from 'lucide-react';
import type { Task, TaskStatus } from '../types/task';
import {
  formatDueDate,
  getCategoryStyle,
  getPriorityBadgeStyle,
  isTaskOverdue,
  PRIORITY_LABELS,
} from '../utils/taskHelpers';

interface TaskTableProps {
  tasks: Task[];
  onMoveStatus: (task: Task, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskTable({
  tasks,
  onMoveStatus,
  onEdit,
  onDelete,
}: TaskTableProps) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-800 bg-[#0f1623]/60 px-6 py-16 text-center">
        <p className="text-sm font-medium text-slate-300">No matching tasks found</p>
        <p className="mt-1 text-xs text-slate-500">
          Try adjusting your search query or filters, or create a new task.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#0f1623]/80">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3 font-semibold">ID</th>
              <th className="px-4 py-3 font-semibold">Task</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Priority</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Due Date</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const priorityStyle = getPriorityBadgeStyle(task.priority);

              return (
                <tr
                  key={task.id}
                  className="transition hover:bg-slate-900/60"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-500">
                    TSK-{task.id}
                  </td>

                  <td className="max-w-md px-4 py-3">
                    <div className="font-medium text-slate-100">{task.title}</div>
                    {task.description && (
                      <div className="mt-0.5 truncate text-[11px] text-slate-400">
                        {task.description}
                      </div>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        onMoveStatus(task, e.target.value as TaskStatus)
                      }
                      aria-label={`Change status for ${task.title}`}
                      className="rounded-md border border-slate-700/80 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-200 outline-none focus:border-emerald-500/60"
                    >
                      <option value="PENDING">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Done</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${priorityStyle.pill}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`}
                      />
                      {PRIORITY_LABELS[task.priority]}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    {task.category ? (
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${getCategoryStyle(
                          task.category
                        )}`}
                      >
                        {task.category}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <div
                      className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${
                        overdue ? 'text-rose-400' : 'text-slate-300'
                      }`}
                    >
                      {overdue ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      <span>{formatDueDate(task.dueDate)}</span>
                      {overdue && (
                        <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-300">
                          Overdue
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
                        title="Edit task"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400"
                        title="Delete task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
