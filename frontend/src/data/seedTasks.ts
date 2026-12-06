import type { Task } from '../types/task';

function offsetDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function offsetTimestamp(hoursAgo: number): string {
  const date = new Date(Date.now() - hoursAgo * 3600 * 1000);
  return date.toISOString();
}

export const CATEGORY_PRESETS = [
  'Database',
  'Security',
  'Architecture',
  'API',
  'DevOps',
  'Performance',
  'Testing',
  'Observability',
] as const;

export function createSeedTasks(): Task[] {
  return [
    {
      id: 1,
      title: 'Optimize PostgreSQL composite indexes for multi-tenant queries',
      description:
        'Add partial B-tree index on tasks(user_id, status, due_date) and inspect EXPLAIN ANALYZE plans to eliminate sequential scans above 100k rows.',
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      category: 'Database',
      dueDate: offsetDate(-2),
      createdAt: offsetTimestamp(96),
      updatedAt: offsetTimestamp(4),
      userId: 1,
    },
    {
      id: 2,
      title: 'Enforce JWT refresh token rotation & reuse detection',
      description:
        'Rotate refresh tokens on each exchange and revoke the active token family immediately if a previously spent token is replayed.',
      status: 'PENDING',
      priority: 'URGENT',
      category: 'Security',
      dueDate: offsetDate(-1),
      createdAt: offsetTimestamp(82),
      updatedAt: offsetTimestamp(12),
      userId: 1,
    },
    {
      id: 3,
      title: 'Plan zero-downtime multi-region schema migration',
      description:
        'Split column renames into expand-and-contract Flyway migrations with dual-write compatibility across rolling Kubernetes pods.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      category: 'Architecture',
      dueDate: offsetDate(3),
      createdAt: offsetTimestamp(64),
      updatedAt: offsetTimestamp(6),
      userId: 1,
    },
    {
      id: 4,
      title: 'Add idempotency keys to webhook ingestion endpoints',
      description:
        'Accept Idempotency-Key headers, cache response fingerprints in Redis for 24h, and guard against duplicate payment/task triggers.',
      status: 'PENDING',
      priority: 'HIGH',
      category: 'API',
      dueDate: offsetDate(5),
      createdAt: offsetTimestamp(50),
      updatedAt: offsetTimestamp(18),
      userId: 1,
    },
    {
      id: 5,
      title: 'Instrument OpenTelemetry tracing across Spring Boot services',
      description:
        'Export W3C traceparent spans and HikariCP pool gauges to Grafana Tempo to isolate P99 latency regressions.',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      category: 'Observability',
      dueDate: offsetDate(6),
      createdAt: offsetTimestamp(40),
      updatedAt: offsetTimestamp(9),
      userId: 1,
    },
    {
      id: 6,
      title: 'Harden GitHub Actions CI pipeline with layer caching',
      description:
        'Run parallel JDK 21 Maven test and Node 22 Vite build workflows with pinned action SHAs and dependency caching.',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      category: 'DevOps',
      dueDate: offsetDate(-3),
      createdAt: offsetTimestamp(140),
      updatedAt: offsetTimestamp(24),
      userId: 1,
    },
    {
      id: 7,
      title: 'Write Testcontainers integration suite for PostgreSQL 16',
      description:
        'Cover JWT auth guards, cross-tenant authorization isolation, Specification search queries, and stats aggregation against real Postgres.',
      status: 'COMPLETED',
      priority: 'HIGH',
      category: 'Testing',
      dueDate: offsetDate(-1),
      createdAt: offsetTimestamp(120),
      updatedAt: offsetTimestamp(16),
      userId: 1,
    },
    {
      id: 8,
      title: 'Benchmark HikariCP connection pool saturation under burst load',
      description:
        'Run k6 stress scenarios at 500 req/s to validate connection timeout thresholds and virtual thread throughput on Java 21.',
      status: 'COMPLETED',
      priority: 'LOW',
      category: 'Performance',
      dueDate: offsetDate(-4),
      createdAt: offsetTimestamp(168),
      updatedAt: offsetTimestamp(36),
      userId: 1,
    },
  ];
}
