export type DataSourceType = 'mysql' | 'postgresql' | 'mongodb' | 'oracle' | 'sqlserver';

export interface DataSourceItem {
  id: string;
  name: string;
  type: DataSourceType;
  host: string;
  port: number;
  database: string;
  status: 'online' | 'offline';
}

export interface TableItem {
  name: string;
  rowCount: number;
  sizeMB: number;
  selected?: boolean;
  targetName?: string;
}

export type MigrationStatus = 'waiting' | 'running' | 'success' | 'failed';

export interface TableProgress {
  name: string;
  targetName: string;
  total: number;
  migrated: number;
  status: MigrationStatus;
  message?: string;
}

export interface MigrationTask {
  taskId: string;
  sourceId: string;
  targetId: string;
  status: MigrationStatus;
  startedAt: string;
  finishedAt?: string;
  tables: TableProgress[];
}

export interface StartMigrationParams {
  sourceId: string;
  targetId: string;
  tables: {
    name: string;
    targetName: string;
  }[];
}
