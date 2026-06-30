import React from 'react';
import { Card, Row, Col, Tag, Empty } from 'antd';
import {
  DatabaseOutlined,
  CheckCircleFilled,
  CloudServerOutlined,
} from '@ant-design/icons';
import { DataSourceItem } from '../data.d';
import styles from '../style.less';

interface SelectDataSourceProps {
  title: string;
  dataSources: DataSourceItem[];
  selectedId?: string;
  disabledId?: string;
  loading?: boolean;
  onSelect: (id: string) => void;
}

const typeColor: Record<string, string> = {
  mysql: 'blue',
  postgresql: 'cyan',
  mongodb: 'green',
  oracle: 'red',
  sqlserver: 'purple',
};

const SelectDataSource: React.FC<SelectDataSourceProps> = ({
  title,
  dataSources,
  selectedId,
  disabledId,
  loading,
  onSelect,
}) => {
  return (
    <Card
      title={
        <span>
          <CloudServerOutlined /> {title}
        </span>
      }
      loading={loading}
      bordered={false}
    >
      {dataSources.length === 0 ? (
        <Empty description="暂无可用数据源" />
      ) : (
        <Row gutter={[16, 16]}>
          {dataSources.map((ds) => {
            const isSelected = ds.id === selectedId;
            const isDisabled = ds.id === disabledId || ds.status === 'offline';
            return (
              <Col key={ds.id} xs={24} sm={12} md={8}>
                <div
                  className={[
                    styles.dsCard,
                    isSelected ? styles.dsCardSelected : '',
                    isDisabled ? styles.dsCardDisabled : '',
                  ].join(' ')}
                  onClick={() => {
                    if (!isDisabled) {
                      onSelect(ds.id);
                    }
                  }}
                >
                  {isSelected && <CheckCircleFilled className={styles.dsCheck} />}
                  <div className={styles.dsCardTitle}>
                    <DatabaseOutlined /> {ds.name}
                  </div>
                  <div className={styles.dsCardMeta}>
                    <Tag color={typeColor[ds.type]}>{ds.type}</Tag>
                    <Tag color={ds.status === 'online' ? 'success' : 'default'}>
                      {ds.status === 'online' ? '在线' : '离线'}
                    </Tag>
                  </div>
                  <div className={styles.dsCardDesc}>
                    {ds.host}:{ds.port} / {ds.database}
                  </div>
                </div>
              </Col>
            );
          })}
        </Row>
      )}
    </Card>
  );
};

export default SelectDataSource;
