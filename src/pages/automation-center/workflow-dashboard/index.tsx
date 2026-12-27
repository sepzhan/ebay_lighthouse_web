import type { PageType } from '@/pages/toolbox/data';
import { Perm } from '@/utils/const';
import { PermissionSelector, PreferenceSelector } from '@/utils/selectors';
import { callWithDebounce } from '@/utils/utils';
import { useDispatch } from '@@/exports';
import { EyeOutlined } from '@ant-design/icons';
import { ProFormDateRangePicker } from '@ant-design/pro-form';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Tag } from 'antd';
import moment from 'moment';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'umi';
import {
  functionStatusEnum,
  mappingColors,
  mappingFunction,
  mappingStatus,
  workflowStatusEnum,
} from '../const';
import type { WorkflowDashboardRecordItem } from '../data';
import LBCertRenewalDetailModal from '../lb-cert-renewal/LBCertRenewalDetailModal';
import { queryWorkflowDashboardRecord } from '../service';
import styles from '../styles.less';
import EventDetailModal from './eventDetailModal';

const WorkflowDashboardTable: React.FC<Record<string, never>> = () => {
  const actionRef = useRef<ActionType>();
  const [workflowModalVisible, handleWorkflowModalVisible] = useState<boolean>(false);
  const [workflowID, setWorkflowID] = useState<number | null>(null);
  const onModalCancel = useCallback(() => handleWorkflowModalVisible(false), []);
  const [createTime, setCreateTime] = useState<{
    created_at__gte: string;
    created_at__lte: string;
  }>({});
  const [showEventDetailModal, setEventDetailShow] = useState<boolean>(false);
  const [eventID, setEventID] = useState<number | null>(null);
  const preference = useSelector(PreferenceSelector);
  const permissions = useSelector(PermissionSelector);
  const [rendered, setRendered] = useState<boolean>(false);
  const dispatch = useDispatch();
  const currentPage: PageType = 'workflow_dashboard';

  useEffect(() => {
    setRendered(true);
  }, []);

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { workflowDashboardColumnMap: pageSize },
      });
    },
    [dispatch],
  );

  const columns: ProColumns<WorkflowDashboardRecordItem>[] = [
    {
      title: () => {
        return (
          <div className={styles.createTimeStyle}>
            <ProFormDateRangePicker
              label="Create Time"
              fieldProps={{
                showTime: { format: 'HH:mm:ss' },
                format: 'YYYY-MM-DD HH:mm:ss',
                placeholder: ['please select', 'please select'],
                onChange: (value) => {
                  if (value && value[0] && value[1]) {
                    const updatedTime = {
                      created_at__gte: moment(value[0]).format('YYYY-MM-DD HH:mm:ss'),
                      created_at__lte: moment(value[1]).format('YYYY-MM-DD HH:mm:ss'),
                    };
                    setCreateTime(updatedTime);
                  } else {
                    setCreateTime({});
                    actionRef.current?.reload();
                  }
                },
              }}
            />
          </div>
        );
      },
      dataIndex: 'created_at',
      sorter: true,
      hideInSearch: true,
      width: 550,
      render: (text, record) => moment(record.created_at).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: 'Function',
      dataIndex: 'event_type',
      hideInSearch: true,
      filterMultiple: false,
      filters: true,
      valueEnum: functionStatusEnum,
      render: (text, record) => {
        return <div>{mappingFunction[`${record.event_type}`]}</div>;
      },
    },
    {
      title: 'Event',
      dataIndex: 'event',
      hideInSearch: true,
      hideInTable: !permissions.includes(Perm.GET_WORKFLOW_DASHBOARD_EVENT),
      render: (_, record) => {
        return (
          <a
            onClick={async () => {
              setEventID(record.event);
              setEventDetailShow(true);
            }}
          >
            view
          </a>
        );
      },
    },
    {
      title: 'Workflow Status',
      dataIndex: 'status',
      hideInSearch: true,
      filterMultiple: false,
      filters: true,
      valueEnum: workflowStatusEnum,
      render: (text, record) => {
        return (
          <div>
            <Tag color={mappingColors[`${record.status}`]}>{mappingStatus[`${record.status}`]}</Tag>
            <EyeOutlined
              style={{ marginLeft: 5 }}
              onClick={async () => {
                setWorkflowID(record.id);
                handleWorkflowModalVisible(true);
              }}
            />
          </div>
        );
      },
    },
  ];

  return (
    <PageContainer>
      <ProTable<WorkflowDashboardRecordItem>
        actionRef={actionRef}
        search={false}
        rowKey="id"
        request={async (params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.created_at = 'descend';
          } else {
            sorter = { ...defaultSorter };
          }
          const result = await queryWorkflowDashboardRecord({
            ...params,
            sorter,
            event__event_type__in: filter.event_type,
            status__in: filter.status,
            ...createTime,
          });
          return { data: result.data, success: true, total: result.total };
        }}
        columns={columns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100'],
          pageSize: rendered ? undefined : preference.workflowDashboardPageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.workflowDashboardPageSize) {
              callWithDebounce(
                async () => updatePageSizePreference(pageSize),
                'updatePageSizePreference',
                500,
              );
            }
          },
        }}
      />
      <LBCertRenewalDetailModal
        visible={workflowModalVisible}
        workflowID={workflowID}
        onCancel={onModalCancel}
        currentPage={currentPage}
      />
      <EventDetailModal
        visible={showEventDetailModal}
        handleVisible={setEventDetailShow}
        eventID={eventID}
      />
    </PageContainer>
  );
};

export default WorkflowDashboardTable;
