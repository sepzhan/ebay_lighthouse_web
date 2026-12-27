import { Robot } from '@/components/Icon';
import type { RunningFlowListItem } from '@/pages/alert/data';
import { PreferenceSelector } from '@/utils/selectors';
import { InfoCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { Button, Space, Tag, Tooltip } from 'antd';
import moment from 'moment';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { history, useDispatch, useSelector } from 'umi';

import AutoRefresh from '@/components/AutoRefresh';
import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import type { ConnectState } from '@/models/connect';
import { queryRunningFlow, runningFlowUrl } from '@/pages/alert/service';
import type { FieldsTransform } from '@/utils/data';
import {
  callWithDebounce,
  handleDatetimeRangeParam,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  updateUrlFilters,
} from '@/utils/utils';
import { parse } from 'querystring';
import RunningFlowStepModal from '../components/RunningFlowStepModal';
import SuppressionTableDrawer from '../components/SuppressionTableDrawer';
import {
  cancelledStates,
  errorStates,
  fieldValueEnum,
  pendingStates,
  severityColor,
  statesMapping,
  timeoutStates,
} from '../const';

const CSVHeaders = [
  { label: 'Hostname', key: 'device' },
  { label: 'Brief', key: 'event_type' },
  { label: 'Message', key: 'event_message' },
  { label: 'Severity', key: 'event_severity' },
  { label: 'First time Occurred', key: 'first_alert_time' },
  { label: 'Self-Healing Status', key: 'status' },
  { label: 'INC No.', key: 'incident_ticket_no' },
];

const handleCSVData = (data: RunningFlowListItem[]): RunningFlowListItem[] =>
  data.map((i) => ({
    ...i,
    event_type: i.event_detail.event_type,
    first_alert_time: moment(i.first_alert_time).format('YYYY-MM-DD HH:mm:ss'),
  }));

const eventFieldsTransform: FieldsTransform = {
  device: handlePartialValueParam,
  template__event_type: handlePartialValueParam,
  event_message: handlePartialValueParam,
  incident_ticket_no: handlePartialValueParam,
  first_alert_time: handleDatetimeRangeParam,
};

const SelfHealingTable: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const [currentRow, setCurrentRow] = useState<RunningFlowListItem>();
  const [detailModalVisible, handleDetailModalVisible] = useState<boolean>(false);
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [muteRuleDrawerVisible, handleMuteRuleDrawerVisible] = useState<boolean>(false);
  const [createMuteRuleModalVisible, handleMuteRuleModalVisible] = useState<boolean>(false);
  const smartITUrl = useSelector((state: ConnectState) => state.envConfig.smartITUrl);
  const snowUrl = useSelector((state: ConnectState) => state.envConfig.snowUrl);
  const dispatch = useDispatch();
  const preference = useSelector(PreferenceSelector);
  const [rendered, setRenderd] = useState<boolean>(false);

  useEffect(() => {
    setRenderd(true);
    const filters = loadUrlFilters(formRef);
    const queryFromHistory = parse(history.location.search);
    if (filters?.event_id && queryFromHistory.detailModalVisible) {
      handleDetailModalVisible(true);
      setCurrentRow({ event_id: filters.event_id } as RunningFlowListItem);
    }
  }, []);

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { selfHealingColumnMap: map },
      });
    },
    [dispatch],
  );

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { selfHealingPageSize: pageSize },
      });
    },
    [dispatch],
  );

  const columns: ProColumns<RunningFlowListItem>[] = [
    {
      title: 'Hostname',
      dataIndex: 'device',
      sorter: true,
    },
    {
      title: 'Brief',
      dataIndex: 'event_type',
      hideInSearch: true,
    },
    {
      title: 'Brief',
      dataIndex: 'template__event_type',
      hideInTable: true,
    },
    {
      title: 'Message',
      dataIndex: 'event_message',
      sorter: true,
    },
    {
      title: 'Severity',
      dataIndex: 'event_severity',
      sorter: true,
      fieldProps: { mode: 'multiple' },
      render: (_, record) => (
        <Space>
          <Tag color={severityColor[record.event_severity]}>{record.event_severity}</Tag>
        </Space>
      ),
      valueEnum: fieldValueEnum.severity,
    },
    {
      title: 'First time Occurred',
      dataIndex: 'first_alert_time',
      renderText: (t) => moment(t).format('YYYY-MM-DD HH:mm:ss'),
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'First time Occurred',
      dataIndex: 'first_alert_time',
      valueType: 'dateTimeRange',
      hideInTable: true,
    },
    {
      title: 'Self-Healing Status',
      dataIndex: 'status',
      fieldProps: { mode: 'multiple' },
      valueEnum: fieldValueEnum.selfHealingStatus,
      render: (_, record) => {
        let color = 'green';
        if (
          errorStates.includes(record.status) ||
          timeoutStates.includes(record.status) ||
          cancelledStates.includes(record.status)
        ) {
          color = 'red';
        }
        if (pendingStates.includes(record.status)) {
          color = 'orange';
        }
        return (
          <Button
            type="text"
            onClick={() => {
              handleDetailModalVisible(true);
              setCurrentRow(record);
            }}
            // @ts-ignore
            icon={<Robot style={{ color }} />}
          />
        );
      },
    },
    {
      title: 'INC No.',
      dataIndex: 'incident_ticket_no',
      sorter: true,
      render: (text, value) => {
        if (value.incident_ticket_t_id !== '' && value.incident_ticket_no === '') {
          return <div> Syncing </div>;
        } else {
          const url =
            value.incident_ticket_no?.length > 10
              ? `${smartITUrl}${text}`
              : `${snowUrl}/nav_to.do?uri=%2Fincident.do%3Fsysparm_view%3DStandard%26sysparm_query%3Dnumber%253D${value.incident_ticket_no}`;
          return (
            <a href={`${url}`} target="_blank" rel="noreferrer">
              {text}
            </a>
          );
        }
      },
    },
    {
      title: 'Event ID',
      dataIndex: 'event_id',
    },
    {
      title: 'Transaction ID',
      dataIndex: 'incident_ticket_t_id',
      hideInSearch: true,
    },
  ];

  return (
    <PageContainer
      extra={[
        <Button
          key="suppress"
          onClick={() => {
            setCurrentRow(undefined);
            handleMuteRuleDrawerVisible(true);
          }}
        >
          Suppression Alert
          <Tooltip title="Suppressed alert will be muted for 24 hours and released automatically when time's up.">
            <InfoCircleOutlined />
          </Tooltip>
        </Button>,
      ]}
    >
      <ProTable<RunningFlowListItem>
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
        search={{
          labelWidth: 140,
        }}
        scroll={{ x: '100%' }}
        columns={columns}
        request={(params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.first_alert_time = 'descend';
          } else {
            sorter = { ...defaultSorter };
          }
          return queryRunningFlow({ ...params, sorter, filter }, setCurrentQueries, setHasData);
        }}
        beforeSearchSubmit={(params) => {
          if (params.status?.length > 0) {
            let status: string[] = [];
            params.status = params.status.forEach((i: string) => {
              status = status.concat(statesMapping[i]);
            });
            params.status = status;
          }
          return handleQueryParamsBeforeSubmit(params, eventFieldsTransform);
        }}
        onSubmit={(params) => {
          updateUrlFilters(params);
        }}
        onReset={() => updateUrlFilters({})}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100'],
          pageSize: rendered ? undefined : preference.selfHealingPageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.selfHealingPageSize) {
              callWithDebounce(
                async () => updatePageSizePreference(pageSize),
                'updatePageSizePreference',
                500,
              );
            }
          },
        }}
        columnsState={{ value: rendered ? preference.selfHealingColumnMap : {} }}
        onColumnsStateChange={(map) => {
          updateColumnPreference(map);
        }}
        toolbar={{
          actions: [
            // auto refresh
            <AutoRefresh key="auto-refresh" actionRef={actionRef} />,
            // download button
            <DownloadCSVButton
              key="download"
              params={currentQueries}
              url={runningFlowUrl}
              headers={CSVHeaders}
              handleData={handleCSVData}
              hasData={hasData}
            />,
          ],
        }}
      />
      <RunningFlowStepModal
        visible={detailModalVisible}
        onCancel={() => handleDetailModalVisible(false)}
        even_id={currentRow?.event_id}
      />
      <SuppressionTableDrawer
        eventListItemList={[]}
        visible={muteRuleDrawerVisible}
        handleVisible={handleMuteRuleDrawerVisible}
        modalVisible={createMuteRuleModalVisible}
        handleModalVisible={handleMuteRuleModalVisible}
      />
    </PageContainer>
  );
};

export default SelfHealingTable;
