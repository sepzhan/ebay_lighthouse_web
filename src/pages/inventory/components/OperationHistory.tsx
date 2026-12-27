import React, { useMemo, useEffect, useRef } from 'react';
import ProTable from '@ant-design/pro-table';
import { Tag, Table } from 'antd';
import type { ColumnsType } from 'antd/lib/table';
import type { ProColumns, ActionType } from '@ant-design/pro-table';
import { toPrettyString } from '@/utils/utils';
import { queryDeviceOpHistory } from '../service';
import type { DeviceOpHistory } from '../data';

type OperationHistoryProps = {
  deviceID: number;
};

type FieldChangeTableItem = {
  field: string;
  old?: string;
  new?: string;
};

const OperationHistory: React.FC<OperationHistoryProps> = ({ deviceID }) => {
  const actionRef = useRef<ActionType>();
  const operationColumns: ColumnsType<FieldChangeTableItem> = useMemo(
    () => [
      {
        dataIndex: 'field',
        render: (text) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
      },
      {
        dataIndex: 'old',
        render: (text) =>
          text ? (
            <Tag color="red" style={{ textDecorationLine: 'line-through', whiteSpace: 'normal' }}>
              {text}
            </Tag>
          ) : null,
      },
      {
        dataIndex: 'new',
        render: (text) =>
          text ? (
            <Tag color="green" style={{ whiteSpace: 'normal' }}>
              {text}
            </Tag>
          ) : null,
      },
    ],
    [],
  );

  useEffect(() => {
    actionRef.current?.reloadAndRest?.();
  }, [deviceID]);

  const columns: ProColumns<DeviceOpHistory>[] = useMemo(
    () => [
      {
        title: 'Time',
        dataIndex: 'created_at',
        valueType: 'dateTime',
      },
      {
        title: 'Operator',
        dataIndex: 'user',
      },
      {
        title: 'Change',
        align: 'center',
        dataIndex: 'operation_history',
        render: (_, record) => {
          const { operation_history } = record;
          let dataSource;
          if (!operation_history.change) {
            // add
            dataSource = Object.keys(operation_history.new).map((field) => ({
              field,
              new: toPrettyString(operation_history.new[field]),
            }));
          } else {
            // update
            dataSource = operation_history.change?.map((field) => ({
              field,
              old: toPrettyString(operation_history.old[field]),
              new: toPrettyString(operation_history.new[field]),
            }));
          }
          return (
            <Table<FieldChangeTableItem>
              size="small"
              columns={operationColumns}
              pagination={false}
              showHeader={false}
              dataSource={dataSource}
            />
          );
        },
      },
    ],
    [],
  );

  return (
    <ProTable<DeviceOpHistory>
      actionRef={actionRef}
      scroll={{ x: '30%' }}
      rowKey="id"
      columns={columns}
      pagination={{
        showQuickJumper: true,
      }}
      toolBarRender={false}
      search={false}
      request={(params) =>
        queryDeviceOpHistory({ ...params, dev_id: deviceID, sorter: { created_at: 'descend' } })
      }
    />
  );
};

export default OperationHistory;
