// eslint-disable-next-line import/no-extraneous-dependencies
import { Request, Response } from 'express';
import {
  DataSourceItem,
  TableItem,
  MigrationTask,
  TableProgress,
  StartMigrationParams,
} from '@/pages/Migration/data';

const dataSources: DataSourceItem[] = [
  {
    id: 'ds-mysql-prod',
    name: '生产 MySQL',
    type: 'mysql',
    host: '10.0.0.11',
    port: 3306,
    database: 'app_prod',
    status: 'online',
  },
  {
    id: 'ds-pg-analytics',
    name: '分析 PostgreSQL',
    type: 'postgresql',
    host: '10.0.0.21',
    port: 5432,
    database: 'analytics',
    status: 'online',
  },
  {
    id: 'ds-mongo-archive',
    name: '归档 MongoDB',
    type: 'mongodb',
    host: '10.0.0.31',
    port: 27017,
    database: 'archive',
    status: 'online',
  },
  {
    id: 'ds-oracle-legacy',
    name: '遗留 Oracle',
    type: 'oracle',
    host: '10.0.0.41',
    port: 1521,
    database: 'LEGACY',
    status: 'offline',
  },
  {
    id: 'ds-sqlserver-crm',
    name: 'CRM SQL Server',
    type: 'sqlserver',
    host: '10.0.0.51',
    port: 1433,
    database: 'crm',
    status: 'online',
  },
];

const sampleTableNames = [
  'users',
  'orders',
  'order_items',
  'products',
  'categories',
  'payments',
  'shipments',
  'reviews',
  'coupons',
  'audit_logs',
];

const genTables = (sourceId: string): TableItem[] => {
  // Use the sourceId to make counts deterministic-ish per source.
  const seed = sourceId.length;
  return sampleTableNames.map((name, idx) => ({
    name,
    rowCount: Math.floor((idx + 1) * 1000 * (seed % 5 || 1) + Math.random() * 5000),
    sizeMB: Math.round(((idx + 1) * 3.5 + Math.random() * 20) * 10) / 10,
    selected: idx < 4,
    targetName: name,
  }));
};

// In-memory store of running migration tasks.
const tasks: Record<string, MigrationTask & { _batch: number }> = {};

function getDataSources(req: Request, res: Response) {
  res.json({ data: dataSources, success: true });
}

function getTables(req: Request, res: Response) {
  const sourceId = (req.query.sourceId as string) || dataSources[0].id;
  res.json({ data: genTables(sourceId), success: true });
}

function startMigration(req: Request, res: Response) {
  const body = (req.body || {}) as StartMigrationParams;
  const taskId = `task-${Date.now()}`;
  const tableProgress: TableProgress[] = (body.tables || []).map((t) => ({
    name: t.name,
    targetName: t.targetName || t.name,
    total: Math.floor(Math.random() * 90000) + 10000,
    migrated: 0,
    status: 'waiting',
  }));

  tasks[taskId] = {
    taskId,
    sourceId: body.sourceId,
    targetId: body.targetId,
    status: 'running',
    startedAt: new Date().toISOString(),
    tables: tableProgress,
    _batch: 0,
  };

  res.json({ data: { taskId }, success: true });
}

function getStatus(req: Request, res: Response) {
  const taskId = req.query.taskId as string;
  const task = tasks[taskId];
  if (!task) {
    res.json({ success: false, message: '任务不存在' });
    return;
  }

  // Advance the simulation one batch per poll so the UI shows live progress.
  task._batch += 1;
  let allDone = true;
  task.tables.forEach((tp) => {
    if (tp.status === 'success' || tp.status === 'failed') {
      return;
    }
    tp.status = 'running';
    const step = Math.ceil(tp.total * (0.12 + Math.random() * 0.18));
    tp.migrated = Math.min(tp.total, tp.migrated + step);
    if (tp.migrated >= tp.total) {
      tp.status = 'success';
      tp.message = '迁移完成';
    } else {
      allDone = false;
    }
  });

  if (allDone) {
    task.status = 'success';
    task.finishedAt = task.finishedAt || new Date().toISOString();
  }

  const { _batch, ...rest } = task;
  res.json({ data: rest, success: true });
}

export default {
  'GET /api/migration/datasources': getDataSources,
  'GET /api/migration/tables': getTables,
  'POST /api/migration/start': startMigration,
  'GET /api/migration/status': getStatus,
};
