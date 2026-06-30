import request from '@/utils/request';
import { StartMigrationParams } from './data.d';

export async function queryDataSources() {
  return request('/api/migration/datasources');
}

export async function queryTables(sourceId: string) {
  return request('/api/migration/tables', {
    params: { sourceId },
  });
}

export async function startMigration(params: StartMigrationParams) {
  return request('/api/migration/start', {
    method: 'POST',
    data: params,
  });
}

export async function queryMigrationStatus(taskId: string) {
  return request('/api/migration/status', {
    params: { taskId },
  });
}
