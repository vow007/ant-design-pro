import React from 'react';
import { Table, Input, Tag } from 'antd';
import { TableItem } from '../data.d';

interface TableMappingProps {
  tables: TableItem[];
  loading?: boolean;
  selectedRowKeys: string[];
  onSelectChange: (keys: string[]) => void;
  onTargetNameChange: (name: string, targetName: string) => void;
}

const TableMapping: React.FC<TableMappingProps> = ({
  tables,
  loading,
  selectedRowKeys,
  onSelectChange,
  onTargetNameChange,
}) => {
  const columns = [
    {
      title: '源表',
      dataIndex: 'name',
      render: (name: string) => (
        <span>
          <Tag color="blue">表</Tag>
          {name}
        </span>
      ),
    },
    {
      title: '行数',
      dataIndex: 'rowCount',
      render: (val: number) => val.toLocaleString(),
      sorter: (a: TableItem, b: TableItem) => a.rowCount - b.rowCount,
    },
    {
      title: '大小',
      dataIndex: 'sizeMB',
      render: (val: number) => `${val} MB`,
      sorter: (a: TableItem, b: TableItem) => a.sizeMB - b.sizeMB,
    },
    {
      title: '目标表名',
      dataIndex: 'targetName',
      render: (_: string, record: TableItem) => (
        <Input
          defaultValue={record.targetName || record.name}
          size="small"
          disabled={!selectedRowKeys.includes(record.name)}
          onChange={(e) => onTargetNameChange(record.name, e.target.value)}
          style={{ width: 180 }}
        />
      ),
    },
  ];

  return (
    <Table<TableItem>
      rowKey="name"
      loading={loading}
      dataSource={tables}
      columns={columns}
      pagination={false}
      size="middle"
      rowSelection={{
        selectedRowKeys,
        onChange: (keys) => onSelectChange(keys as string[]),
      }}
    />
  );
};

export default TableMapping;
