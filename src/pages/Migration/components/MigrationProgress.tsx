import React from 'react';
import { Progress, List, Tag, Statistic, Row, Col, Card } from 'antd';
import {
  LoadingOutlined,
  CheckCircleTwoTone,
  CloseCircleTwoTone,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { MigrationTask, MigrationStatus, TableProgress } from '../data.d';

interface MigrationProgressProps {
  task?: MigrationTask;
}

const statusTag = (status: MigrationStatus) => {
  switch (status) {
    case 'running':
      return (
        <Tag icon={<LoadingOutlined />} color="processing">
          迁移中
        </Tag>
      );
    case 'success':
      return (
        <Tag icon={<CheckCircleTwoTone twoToneColor="#52c41a" />} color="success">
          完成
        </Tag>
      );
    case 'failed':
      return (
        <Tag icon={<CloseCircleTwoTone twoToneColor="#ff4d4f" />} color="error">
          失败
        </Tag>
      );
    default:
      return (
        <Tag icon={<ClockCircleOutlined />} color="default">
          等待中
        </Tag>
      );
  }
};

const MigrationProgress: React.FC<MigrationProgressProps> = ({ task }) => {
  const tables = task?.tables || [];
  const totalRows = tables.reduce((sum, t) => sum + t.total, 0);
  const migratedRows = tables.reduce((sum, t) => sum + t.migrated, 0);
  const overall = totalRows === 0 ? 0 : Math.floor((migratedRows / totalRows) * 100);
  const doneCount = tables.filter((t) => t.status === 'success').length;

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
            <Progress
              type="dashboard"
              percent={overall}
              status={task?.status === 'failed' ? 'exception' : undefined}
            />
            <div>总体进度</div>
          </Col>
          <Col xs={12} sm={5}>
            <Statistic title="已完成表" value={doneCount} suffix={`/ ${tables.length}`} />
          </Col>
          <Col xs={12} sm={5}>
            <Statistic title="已迁移行数" value={migratedRows} />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic title="总行数" value={totalRows} />
          </Col>
        </Row>
      </Card>

      <List<TableProgress>
        header={<b>各表迁移明细</b>}
        bordered
        dataSource={tables}
        renderItem={(item) => {
          const percent = item.total === 0 ? 0 : Math.floor((item.migrated / item.total) * 100);
          return (
            <List.Item>
              <List.Item.Meta
                title={
                  <span>
                    {item.name} <span style={{ color: '#999' }}>→</span> {item.targetName}{' '}
                    {statusTag(item.status)}
                  </span>
                }
                description={`${item.migrated.toLocaleString()} / ${item.total.toLocaleString()} 行`}
              />
              <div style={{ width: 220 }}>
                <Progress
                  percent={percent}
                  size="small"
                  status={
                    item.status === 'failed'
                      ? 'exception'
                      : item.status === 'success'
                      ? 'success'
                      : 'active'
                  }
                />
              </div>
            </List.Item>
          );
        }}
      />
    </div>
  );
};

export default MigrationProgress;
