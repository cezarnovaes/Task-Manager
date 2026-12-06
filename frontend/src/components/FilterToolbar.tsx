import {
  ArrowUpDown,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import type {
  SortField,
  TaskFilters,
  TaskPriority,
  TaskStatus,
  ViewMode,
} from '../types/task';

interface FilterToolbarProps {
  filters: TaskFilters;
  categories: string[];
  viewMode: ViewMode;
  resultCount: number;
  onChangeFilters: (next: Partial<TaskFilters>) => void;
  onClearFilters: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
}

export function FilterToolbar({
  filters,
  categories,
  viewMode,
  resultCount,
  onChangeFilters,
  onClearFilters,
  onChangeViewMode,
}: FilterToolbarProps) {
  const hasActiveFilters =
    filters.q.trim() !== '' ||
    filters.status !== 'ALL' ||
    filters.priority !== 'ALL' ||
    filters.category !== 'ALL';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0f1623]/80 p-3 lg:flex-row lg:items-center lg:justify-between">
      {/* Search & Select Filters */}
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => onChangeFilters({ q: e.target.value })}
            placeholder="Search tasks (?q=postgres, jwt...)"
            aria-label="Search tasks"
            className="w-full rounded-lg border border-slate-800 bg-slate-950/90 py-1.5 pl-8 pr-8 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => onChangeFilters({ q: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={filters.status}
          onChange={(e) =>
            onChangeFilters({ status: e.target.value as TaskStatus | 'ALL' })
          }
          aria-label="Filter by status"
          className="rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1.5 text-xs text-slate-200 outline-none transition focus:border-emerald-500/60"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Done</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <select
          value={filters.priority}
          onChange={(e) =>
            onChangeFilters({ priority: e.target.value as TaskPriority | 'ALL' })
          }
          aria-label="Filter by priority"
          className="rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1.5 text-xs text-slate-200 outline-none transition focus:border-emerald-500/60"
        >
          <option value="ALL">All Priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          value={filters.category}
          onChange={(e) => onChangeFilters({ category: e.target.value })}
          aria-label="Filter by category"
          className="rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1.5 text-xs text-slate-200 outline-none transition focus:border-emerald-500/60"
        >
          <option value="ALL">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-800/60 px-2 py-1.5 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Sort + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
        <span className="font-mono text-[11px] text-slate-500">
          {resultCount} {resultCount === 1 ? 'task' : 'tasks'}
        </span>

        <div className="flex items-center gap-1.5">
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onChangeFilters({ sortBy: e.target.value as SortField })
            }
            aria-label="Sort field"
            className="rounded-lg border border-slate-800 bg-slate-950/90 px-2 py-1.5 text-xs text-slate-300 outline-none focus:border-emerald-500/60"
          >
            <option value="createdAt">Sort: Created</option>
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title</option>
          </select>

          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                direction: filters.direction === 'ASC' ? 'DESC' : 'ASC',
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/90 px-2 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-slate-700 hover:text-slate-100"
            title="Toggle sort direction"
          >
            <ArrowUpDown className="h-3 w-3" />
            {filters.direction}
          </button>
        </div>

        <div
          role="group"
          aria-label="Workspace view mode"
          className="inline-flex rounded-lg border border-slate-800 bg-slate-950/90 p-0.5"
        >
          <button
            type="button"
            onClick={() => onChangeViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === 'kanban'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Board
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === 'list'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Table
          </button>
        </div>
      </div>
    </div>
  );
}
