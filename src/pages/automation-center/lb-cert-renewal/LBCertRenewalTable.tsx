import AutoRefresh from '@/components/AutoRefresh';
import type { FieldsTransform } from '@/utils/data';
import { PreferenceSelector } from '@/utils/selectors';
import {
  callWithDebounce,
  handleDatetimeRangeParam,
  handleDatetimeRangeParamV2,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  updateUrlFilters,
} from '@/utils/utils';
import { CrownOutlined, DesktopOutlined, EyeOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { Button, Tag } from 'antd';
import moment from 'moment';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'umi';
import { CertRenewHostRoleEnum, CertRenewHostStatusEnum } from '../const';
import type { RecordItem } from '../data';
import { queryCertRenewRecord } from '../service';
import styles from '../styles.less';

const recordFieldsTransform: FieldsTransform = {
  hostname: handlePartialValueParam,
  cert_name: handlePartialValueParam,
  expired_time: handleDatetimeRangeParamV2,
  latest_host_cert_imported_at: handleDatetimeRangeParam,
};

type LBCertRenewalTableProps = {
  handleDetailModalVisible: (visible: boolean) => void;
  setCurrentWorkflow: (workflowID: number) => void;
};

const LBCertRenewalTable: React.FC<LBCertRenewalTableProps> = ({
  handleDetailModalVisible,
  setCurrentWorkflow,
}) => {
  const [rendered, setRenderd] = useState<boolean>(false);
  const formRef = useRef<FormInstance>();
  const actionRef = useRef<ActionType>();
  const preference = useSelector(PreferenceSelector);
  const dispatch = useDispatch();

  useEffect(() => {
    setRenderd(true);
    loadUrlFilters(formRef);
  }, []);

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { certRenewPageSize: pageSize },
      });
    },
    [dispatch],
  );

  const columns: ProColumns<RecordItem>[] = useMemo(
    () => [
      {
        title: 'Expiring Cert',
        hideInSearch: true,
        render: (_, record) => (
          <div className={styles.certCell}>
            <p>
              <span>Cert Name: </span>
              {record.old_cert_name}
            </p>
            <p>
              <span>Cert SN: </span>
              {record.old_serial_number}
            </p>
            <p>
              <span>Expire time: </span>
              {moment(record.old_expired_time).format('YYYY-MM-DD HH:mm:ss')}
            </p>
          </div>
        ),
      },
      {
        title: 'New Cert',
        hideInSearch: true,
        render: (_, record) => (
          <div className={styles.certCell}>
            <p>
              <span>Cert Name: </span>
              {record.new_cert_name}
            </p>
            <p>
              <span>Cert SN: </span>
              {record.new_serial_number}
            </p>
            <p>
              <span>Expire time: </span>
              {moment(record.new_expired_time).format('YYYY-MM-DD HH:mm:ss')}
            </p>
          </div>
        ),
      },
      {
        title: 'Last Install',
        dataIndex: 'latest_host_cert_imported_at',
        sorter: true,
        valueType: 'dateTime',
        tooltip: 'the latest time when the new cert was installed on a LB',
        hideInSearch: true,
        render: (dom) => <div style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>{dom}</div>,
      },
      {
        title: 'Last Activation',
        dataIndex: 'latest_host_cert_activated_at',
        sorter: true,
        valueType: 'dateTime',
        tooltip: 'the latest time when the new cert was activated on a LB',
        hideInSearch: true,
        render: (dom) => <div style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>{dom}</div>,
      },
      {
        title: 'CHG No.',
        dataIndex: 'latest_cr_number',
        sorter: true,
        tooltip: 'the latest cr_number when the new cert was activated on a LB',
        hideInSearch: true,
        render: (dom) => <div style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>{dom}</div>,
      },
      {
        title: 'Hostname',
        hideInSearch: true,
        tooltip: 'the starred host generated the private key',
        render: (_, record) => (
          <>
            {record.cert_renew_hosts.map((host) => {
              let color;
              switch (host.status) {
                case CertRenewHostStatusEnum.ErrorTerminated:
                  color = 'error';
                  break;
                case CertRenewHostStatusEnum.ErrorPaused:
                  color = 'warning';
                  break;
                case CertRenewHostStatusEnum.Done:
                  color = 'success';
                  break;
                case CertRenewHostStatusEnum.Canceled:
                  color = 'grey';
                  break;
                default:
                  color = 'default';
              }
              return (
                <div key={host.workflow} style={{ whiteSpace: 'nowrap' }}>
                  <Tag icon={<DesktopOutlined />} color={color}>
                    {host.hostname}
                    {host.role === CertRenewHostRoleEnum.Source && (
                      <span>
                        {' '}
                        <CrownOutlined />
                      </span>
                    )}
                  </Tag>
                  <Button
                    type="text"
                    shape="circle"
                    icon={<EyeOutlined />}
                    onClick={() => {
                      setCurrentWorkflow(host.workflow);
                      handleDetailModalVisible(true);
                    }}
                  />
                </div>
              );
            })}
          </>
        ),
      },
      {
        title: 'Hostname',
        dataIndex: 'hostname',
        hideInTable: true,
      },
      {
        title: 'Cert Name',
        dataIndex: 'cert_name',
        hideInTable: true,
      },
      {
        title: 'Cert s/n',
        dataIndex: 'serial_number',
        hideInTable: true,
      },
      {
        title: 'Cert Expire Time',
        dataIndex: 'expired_time',
        valueType: 'dateTimeRange',
        hideInTable: true,
      },
      {
        title: 'Last Install',
        dataIndex: 'latest_host_cert_imported_at',
        valueType: 'dateTimeRange',
        hideInTable: true,
      },
      {
        title: 'Last Activation',
        dataIndex: 'latest_host_cert_activated_at',
        valueType: 'dateTimeRange',
        hideInTable: true,
      },
      {
        title: 'CHG No.',
        dataIndex: 'latest_cr_number',
        hideInTable: true,
      },
    ],
    [],
  );

  return (
    <ProTable<RecordItem>
      actionRef={actionRef}
      formRef={formRef}
      rowKey="id"
      scroll={{ x: '100%' }}
      search={{
        labelWidth: 140,
        defaultCollapsed: false,
      }}
      options={{ setting: false }}
      columns={columns}
      beforeSearchSubmit={(params) => {
        return handleQueryParamsBeforeSubmit(params, recordFieldsTransform);
      }}
      onSubmit={(params) => {
        updateUrlFilters(params);
      }}
      onReset={() => updateUrlFilters({})}
      toolbar={{
        actions: [
          // auto refresh
          <AutoRefresh key="auto-refresh" actionRef={actionRef} defaultRunning={false} />,
        ],
      }}
      request={async (params, defaultSorter, filter) => {
        let sorter: Record<string, 'descend' | 'ascend' | null> = {};
        if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
          sorter.last_updated = 'descend';
        } else {
          sorter = { ...defaultSorter };
        }
        return await queryCertRenewRecord({ ...params, sorter, filter });
      }}
      pagination={{
        pageSizeOptions: ['10', '20', '50', '100'],
        pageSize: rendered ? undefined : preference.devicePageSize,
        onChange: (_, pageSize) => {
          if (pageSize !== preference.devicePageSize) {
            callWithDebounce(
              async () => updatePageSizePreference(pageSize),
              'updatePageSizePreference',
              500,
            );
          }
        },
      }}
    />
  );
};

export default LBCertRenewalTable;
