import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import { Card, Steps, Button, message, Result, Row, Col, Divider } from 'antd';
import {
  SyncOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';

import SelectDataSource from './components/SelectDataSource';
import TableMapping from './components/TableMapping';
import MigrationProgress from './components/MigrationProgress';
import {
  queryDataSources,
  queryTables,
  startMigration,
  queryMigrationStatus,
} from './service';
import { DataSourceItem, TableItem, MigrationTask } from './data.d';
import styles from './style.less';

const { Step } = Steps;

const MigrationPage: React.FC<{}> = () => {
  const [current, setCurrent] = useState<number>(0);

  const [dataSources, setDataSources] = useState<DataSourceItem[]>([]);
  const [dsLoading, setDsLoading] = useState<boolean>(false);
  const [sourceId, setSourceId] = useState<string | undefined>();
  const [targetId, setTargetId] = useState<string | undefined>();

  const [tables, setTables] = useState<TableItem[]>([]);
  const [tablesLoading, setTablesLoading] = useState<boolean>(false);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [targetNames, setTargetNames] = useState<Record<string, string>>({});

  const [task, setTask] = useState<MigrationTask | undefined>();
  const [migrating, setMigrating] = useState<boolean>(false);
  const timerRef = useRef<number | undefined>(undefined);

  // Load datasources on mount.
  useEffect(() => {
    setDsLoading(true);
    queryDataSources()
      .then((res) => setDataSources(res?.data || []))
      .finally(() => setDsLoading(false));
  }, []);

  // Clear polling timer on unmount.
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const loadTables = useCallback((id: string) => {
    setTablesLoading(true);
    queryTables(id)
      .then((res) => {
        const list: TableItem[] = res?.data || [];
        setTables(list);
        const preselected = list.filter((t) => t.selected).map((t) => t.name);
        setSelectedTables(preselected);
        const names: Record<string, string> = {};
        list.forEach((t) => {
          names[t.name] = t.targetName || t.name;
        });
        setTargetNames(names);
      })
      .finally(() => setTablesLoading(false));
  }, []);

  const goToMapping = () => {
    if (!sourceId || !targetId) {
      message.warning('请同时选择源数据源和目标数据源');
      return;
    }
    if (sourceId === targetId) {
      message.warning('源数据源与目标数据源不能相同');
      return;
    }
    loadTables(sourceId);
    setCurrent(1);
  };

  const pollStatus = useCallback((taskId: string) => {
    const tick = () => {
      queryMigrationStatus(taskId).then((res) => {
        if (!res?.success) {
          return;
        }
        const t: MigrationTask = res.data;
        setTask(t);
        if (t.status === 'success' || t.status === 'failed') {
          if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = undefined;
          }
          setMigrating(false);
          setCurrent(3);
        }
      });
    };
    tick();
    timerRef.current = window.setInterval(tick, 1200);
  }, []);

  const handleStart = () => {
    if (selectedTables.length === 0) {
      message.warning('请至少选择一张需要迁移的表');
      return;
    }
    setMigrating(true);
    setCurrent(2);
    startMigration({
      sourceId: sourceId as string,
      targetId: targetId as string,
      tables: selectedTables.map((name) => ({
        name,
        targetName: targetNames[name] || name,
      })),
    }).then((res) => {
      const taskId = res?.data?.taskId;
      if (taskId) {
        pollStatus(taskId);
      } else {
        message.error('启动迁移任务失败');
        setMigrating(false);
      }
    });
  };

  const handleReset = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = undefined;
    }
    setCurrent(0);
    setSourceId(undefined);
    setTargetId(undefined);
    setTables([]);
    setSelectedTables([]);
    setTargetNames({});
    setTask(undefined);
    setMigrating(false);
  };

  const sourceName = dataSources.find((d) => d.id === sourceId)?.name;
  const targetName = dataSources.find((d) => d.id === targetId)?.name;

  return (
    <PageContainer
      content="通过可视化向导完成数据迁移：选择源与目标数据源、配置迁移的表、实时查看迁移进度。"
    >
      <Card bordered={false}>
        <div className={styles.stepsWrapper}>
          <Steps current={current}>
            <Step title="选择数据源" />
            <Step title="配置迁移表" />
            <Step title="执行迁移" />
            <Step title="完成" />
          </Steps>
        </div>

        <div className={styles.stepContent}>
          {current === 0 && (
            <>
              <Row gutter={16}>
                <Col xs={24} lg={12}>
                  <SelectDataSource
                    title="源数据源"
                    dataSources={dataSources}
                    selectedId={sourceId}
                    disabledId={targetId}
                    loading={dsLoading}
                    onSelect={setSourceId}
                  />
                </Col>
                <Col xs={24} lg={12}>
                  <SelectDataSource
                    title="目标数据源"
                    dataSources={dataSources}
                    selectedId={targetId}
                    disabledId={sourceId}
                    loading={dsLoading}
                    onSelect={setTargetId}
                  />
                </Col>
              </Row>
              <div className={styles.actions}>
                <Button type="primary" onClick={goToMapping}>
                  下一步 <ArrowRightOutlined />
                </Button>
              </div>
            </>
          )}

          {current === 1 && (
            <>
              <p>
                从 <b>{sourceName}</b> 迁移到 <b>{targetName}</b>，请选择要迁移的表并确认目标表名。
              </p>
              <TableMapping
                tables={tables}
                loading={tablesLoading}
                selectedRowKeys={selectedTables}
                onSelectChange={setSelectedTables}
                onTargetNameChange={(name, value) =>
                  setTargetNames((prev) => ({ ...prev, [name]: value }))
                }
              />
              <div className={styles.actions}>
                <Button onClick={() => setCurrent(0)}>
                  <ArrowLeftOutlined /> 上一步
                </Button>
                <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleStart}>
                  开始迁移（已选 {selectedTables.length} 张表）
                </Button>
              </div>
            </>
          )}

          {current === 2 && (
            <>
              <MigrationProgress task={task} />
              <div className={styles.actions}>
                <Button type="primary" loading={migrating} disabled>
                  <SyncOutlined spin={migrating} /> 迁移进行中…
                </Button>
              </div>
            </>
          )}

          {current === 3 && (
            <Result
              status={task?.status === 'failed' ? 'error' : 'success'}
              title={task?.status === 'failed' ? '迁移失败' : '迁移完成'}
              subTitle={`共迁移 ${task?.tables.length || 0} 张表，从 ${sourceName} 到 ${targetName}。`}
              extra={[
                <Button type="primary" key="again" onClick={handleReset}>
                  再次迁移
                </Button>,
              ]}
            >
              <Divider />
              <MigrationProgress task={task} />
            </Result>
          )}
        </div>
      </Card>
    </PageContainer>
  );
};

export default MigrationPage;
