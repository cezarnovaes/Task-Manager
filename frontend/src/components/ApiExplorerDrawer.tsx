import { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import type { ApiLogEntry, HttpMethod } from '../types/task';
import { GITHUB_URL, SWAGGER_URL } from '../services/taskApi';

interface ApiExplorerDrawerProps {
  isOpen: boolean;
  logs: ApiLogEntry[];
  onClose: () => void;
  onClearLogs: () => void;
}

function methodBadgeClass(method: HttpMethod): string {
  switch (method) {
    case 'GET':
      return 'border-sky-500/35 bg-sky-500/15 text-sky-300';
    case 'POST':
      return 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300';
    case 'PUT':
      return 'border-amber-500/35 bg-amber-500/15 text-amber-300';
    case 'DELETE':
      return 'border-rose-500/35 bg-rose-500/15 text-rose-300';
  }
}

function statusBadgeClass(status: number): string {
  if (status >= 200 && status < 300) return 'text-emerald-400';
  if (status >= 400 && status < 500) return 'text-amber-400';
  return 'text-rose-400';
}

export function ApiExplorerDrawer({
  isOpen,
  logs,
  onClose,
  onClearLogs,
}: ApiExplorerDrawerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  function copyJson(entry: ApiLogEntry) {
    const payload = JSON.stringify(
      {
        method: entry.method,
        endpoint: entry.endpoint,
        status: entry.status,
        latencyMs: entry.latencyMs,
        requestBody: entry.requestBody ?? null,
        responseBody: entry.responseBody ?? null,
      },
      null,
      2
    );
    navigator.clipboard.writeText(payload).catch(() => {});
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <aside
      aria-label="Live REST API Explorer"
      className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-800 bg-[#0b111d]/95 shadow-2xl shadow-black/70 backdrop-blur-md"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-emerald-400" />
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              Live REST API Inspector
            </h2>
            <p className="text-[11px] text-slate-400">
              Spring Boot 3.5 contract · Real-time request log
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onClearLogs}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
            title="Clear log entries"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
            aria-label="Close API inspector"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Log Stream */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {logs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
            Interact with the board to inspect REST requests and JSON payloads.
          </div>
        ) : (
          logs.map((entry) => {
            const isExpanded = expandedId === entry.id;
            return (
              <div
                key={entry.id}
                className="overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/80"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : entry.id)
                  }
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left transition hover:bg-slate-900/80"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  )}

                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${methodBadgeClass(
                      entry.method
                    )}`}
                  >
                    {entry.method}
                  </span>

                  <span className="flex-1 truncate font-mono text-[11px] text-slate-200">
                    {entry.endpoint}
                  </span>

                  <span
                    className={`shrink-0 font-mono text-[11px] font-semibold ${statusBadgeClass(
                      entry.status
                    )}`}
                  >
                    {entry.status}
                  </span>

                  <span className="shrink-0 font-mono text-[10px] text-slate-500">
                    {entry.latencyMs}ms
                  </span>
                </button>

                {isExpanded && (
                  <div className="space-y-2.5 border-t border-slate-800/80 bg-[#070b12] p-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="font-mono">
                        {new Date(entry.timestamp).toLocaleTimeString()} ·{' '}
                        {entry.mode === 'live' ? 'Live HTTP' : 'Demo Sandbox'}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyJson(entry)}
                        className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300 hover:border-slate-700 hover:text-white"
                      >
                        {copiedId === entry.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy JSON
                          </>
                        )}
                      </button>
                    </div>

                    {entry.requestBody !== undefined && (
                      <div>
                        <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                          Request Payload
                        </div>
                        <pre className="max-h-40 overflow-auto rounded-lg border border-slate-800/80 bg-slate-950 p-2.5 font-mono text-[11px] leading-relaxed text-amber-200/90">
                          {JSON.stringify(entry.requestBody, null, 2)}
                        </pre>
                      </div>
                    )}

                    <div>
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Response Body ({entry.status} {entry.statusText})
                      </div>
                      <pre className="max-h-56 overflow-auto rounded-lg border border-slate-800/80 bg-slate-950 p-2.5 font-mono text-[11px] leading-relaxed text-emerald-200/90">
                        {entry.responseBody !== undefined
                          ? JSON.stringify(entry.responseBody, null, 2)
                          : '// 204 No Content'}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Quick Links */}
      <div className="grid grid-cols-2 gap-2 border-t border-slate-800 bg-slate-950/90 p-3">
        <a
          href={SWAGGER_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-300"
        >
          <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
          Swagger Docs
        </a>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-700 hover:text-white"
        >
          <Code2 className="h-3.5 w-3.5 text-slate-400" />
          GitHub Repo
        </a>
      </div>
    </aside>
  );
}
