import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_PRESETS } from '../data/seedTasks';
import type { Task, TaskPriority, TaskRequest, TaskStatus } from '../types/task';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: TaskRequest) => Promise<void>;
}

export function TaskModal({
  isOpen,
  editingTask,
  isSubmitting,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('PENDING');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [category, setCategory] = useState('API');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setStatus(editingTask.status);
      setPriority(editingTask.priority);
      setCategory(editingTask.category ?? '');
      setDueDate(editingTask.dueDate ?? '');
    } else {
      const defaultDue = new Date();
      defaultDue.setDate(defaultDue.getDate() + 5);
      setTitle('');
      setDescription('');
      setStatus('PENDING');
      setPriority('HIGH');
      setCategory('API');
      setDueDate(defaultDue.toISOString().slice(0, 10));
    }
    setError(null);
  }, [isOpen, editingTask]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 3 || trimmed.length > 200) {
      setError('Title must be between 3 and 200 characters.');
      return;
    }
    setError(null);
    try {
      await onSubmit({
        title: trimmed,
        description,
        status,
        priority,
        category,
        dueDate: dueDate || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0f1623] shadow-2xl shadow-black/60">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-sm font-semibold text-slate-100"
            >
              {editingTask ? `Edit Task · TSK-${editingTask.id}` : 'Create Engineering Task'}
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500">
              {editingTask ? `PUT /api/tasks/${editingTask.id}` : 'POST /api/tasks'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-slate-300"
            >
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              required
              minLength={3}
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Add rate limiting to authentication endpoints"
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-xs font-medium text-slate-300"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Technical details, acceptance criteria, or rollout notes..."
              className="mt-1.5 w-full resize-none rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="task-status"
                className="block text-xs font-medium text-slate-300"
              >
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
              >
                <option value="PENDING">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Done</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="block text-xs font-medium text-slate-300"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
              >
                <option value="URGENT">Urgent</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="block text-xs font-medium text-slate-300"
              >
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="task-category"
              className="block text-xs font-medium text-slate-300"
            >
              Category
            </label>
            <input
              id="task-category"
              type="text"
              maxLength={64}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Database, Security, DevOps"
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-500/60"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CATEGORY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCategory(preset)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] transition ${
                    category === preset
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {isSubmitting
                ? 'Saving...'
                : editingTask
                ? 'Save Changes'
                : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
