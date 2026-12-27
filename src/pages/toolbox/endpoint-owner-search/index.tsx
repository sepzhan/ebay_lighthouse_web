import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import { fieldValueEnum } from '@/pages/inventory/const';
import styles from '@/pages/inventory/module/index.less';
import { getHostnameEnum } from '@/pages/inventory/service';
import { macSearchPlaceholder } from '@/pages/toolbox/const';
import type { FieldsTransform } from '@/utils/data';
import { PreferenceSelector } from '@/utils/selectors';
import {
  handleMACParam,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  macReg,
  updateUrlFilters,
} from '@/utils/utils';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { useRequest } from '@umijs/hooks';
import type { FormInstance } from 'antd';
import { Badge, Button, Select } from 'antd';
import moment from 'moment';
import type { ReactNode } from 'react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'umi';
import type { EndpointOwnerSearchItem } from '../data';
import { endpointOwnerSearchUrl, queryEndpointOwnerSearch } from '../service';
import ClearPassModal from './clearPassModal';

const { Option } = Select;
const fieldsTransform: FieldsTransform = {
  endpoint_mac: handleMACParam,
  endpoint_ip: handlePartialValueParam,
  endpoint_name: handlePartialValueParam,
  endpoint_owner: handlePartialValueParam,
  endpoint_type: handlePartialValueParam,
};
const CSVHeaders = [
  { label: 'Switch Hostname', key: 'device_name' },
  { label: 'Switch Port', key: 'switch_port' },
  { label: 'Port Status', key: 'port_status' },
  { label: 'Endpoint Hostname', key: 'endpoint_name' },
  { label: 'Endpoint Owner', key: 'endpoint_owner' },
  { label: 'Endpoint Type', key: 'endpoint_type' },
  { label: 'PlatForm', key: 'platform' },
  { label: 'Endpoint MAC Address', key: 'endpoint_mac' },
  { label: 'Endpoint IP Address', key: 'endpoint_ip' },
  { label: 'Last Sync Time', key: 'last_sync_time' },
];

const handleCSVData = (data: EndpointOwnerSearchItem[]): any => {
  return data.map((item) => ({
    ...item,
    last_sync_time: moment(item.last_sync_time).format('YYYY-MM-DD HH:mm:ss'),
    port_status: item.port_status ? 'Up' : 'Down',
  }));
};

const EndpointOwnerSearchTable: React.FC<{}> = () => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const preference = useSelector(PreferenceSelector);
  const dispatch = useDispatch();
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [rendered, setRendered] = useState<boolean>(false);
  const [clearPassVisible, handleClearPassVisible] = useState<boolean>(false);

  const {
    data: deviceEnum,
    run: runGetHostnameEnum,
    loading: deviceEnumLoading,
  } = useRequest(async (keyWords: string) => await getHostnameEnum(keyWords), {
    debounceInterval: 500,
    manual: true,
  });

  useEffect(() => {
    setRendered(true);
    loadUrlFilters(formRef);
  }, []);

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { endPointOwnerSearchColumnMap: map },
      });
    },
    [dispatch],
  );

  const PlatformDetail = (text: ReactNode, record: EndpointOwnerSearchItem, column?: string) => (
    <div>
      <div>{text}</div>
      <div style={{ marginTop: 10, color: 'gray', textAlign: 'right' }}>
        <div>
          {column === 'switch_port' && record.platform === 'SmartIT' ? 'NetBrain' : record.platform}
        </div>
      </div>
    </div>
  );

  const columns: ProColumns<EndpointOwnerSearchItem>[] = [
    {
      title: 'Switch Hostname',
      dataIndex: 'device_name',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Switch Hostname',
      dataIndex: 'device_name__in',
      valueType: 'select',
      renderFormItem: () => (
        <Select
          mode="multiple"
          labelInValue
          showSearch
          allowClear
          onSearch={runGetHostnameEnum}
          loading={deviceEnumLoading}
          optionLabelProp="label"
          filterOption={false}
          onChange={(value) => {
            let newValue = value;
            if (value.length > 60) {
              newValue = value.slice(0, value.length - 1);
            }
            formRef.current?.setFieldsValue({
              device_name__in: newValue,
            });
          }}
        >
          {deviceEnum?.map(({ label, value, status, serial_number }) => (
            <Option key={serial_number} value={value} label={label}>
              <div className={styles.deviceEnumOptionLabel}>
                <Badge status={fieldValueEnum.status[status].status} />
                <span>{label}</span>
                <code>{serial_number}</code>
              </div>
            </Option>
          ))}
        </Select>
      ),
      hideInTable: true,
    },
    {
      title: 'Switch Port',
      dataIndex: 'switch_port',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: 'Port Description',
      dataIndex: 'port_description',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Port Status',
      dataIndex: 'port_status',
      sorter: true,
      hideInSearch: true,
      valueEnum: {
        true: { text: 'Up', status: 'Success' },
        false: { text: 'Down', status: 'Default' },
      },
    },
    {
      title: 'Endpoint Hostname',
      dataIndex: 'endpoint_name',
      sorter: true,
    },
    {
      title: 'Endpoint Owner',
      dataIndex: 'endpoint_owner',
      sorter: true,
      render: (text, record) => PlatformDetail(text, record),
    },
    {
      title: 'Endpoint Type',
      dataIndex: 'endpoint_type',
      sorter: true,
    },
    {
      title: 'Endpoint MAC Address ',
      dataIndex: 'endpoint_mac',
      sorter: true,
      fieldProps: {
        placeholder: macSearchPlaceholder,
      },
      formItemProps: {
        rules: [
          {
            validator: (_, value) => {
              if (!value) return Promise.resolve();
              const macAddArr = value.trim().split(/\s+/);
              if (macAddArr.length > 60) {
                return Promise.reject(new Error('Max 60 MAC addresses'));
              }
              if (
                macAddArr
                  .filter((item: string) => item !== '')
                  .every((item: string) => macReg.test(item))
              ) {
                return Promise.resolve();
              }
              return Promise.reject(new Error(macSearchPlaceholder));
            },
          },
        ],
      },
    },
    {
      title: 'Endpoint IP Address',
      dataIndex: 'endpoint_ip',
      sorter: true,
    },
    {
      title: 'Last Update',
      dataIndex: 'last_sync_time',
      valueType: 'dateTime',
      sorter: true,
      hideInSearch: true,
    },
  ];

  return (
    <PageContainer
      extra={[
        <Button key="suppress" onClick={() => handleClearPassVisible(true)}>
          ClearPass Device Owner
        </Button>,
      ]}
    >
      <ProTable<EndpointOwnerSearchItem>
        actionRef={actionRef}
        rowKey="id"
        formRef={formRef}
        search={{
          labelWidth: 160,
          span: 8,
          defaultCollapsed: false,
        }}
        scroll={{ x: '100%' }}
        form={{
          ignoreRules: false,
        }}
        beforeSearchSubmit={(params) => {
          if (params.endpoint_mac)
            params.endpoint_mac = params.endpoint_mac.trim().split(/\s+/).join(',');
          if (params.device_name__in)
            params.device_name__in = params.device_name__in.map((d) => d.value).join(',');
          return handleQueryParamsBeforeSubmit(params, fieldsTransform);
        }}
        onSubmit={(params) => {
          updateUrlFilters(params);
        }}
        onReset={() => updateUrlFilters({})}
        request={async (params, sorter, filter) => {
          const res = await queryEndpointOwnerSearch(
            { ...params, sorter, filter },
            setCurrentQueries,
            setHasData,
          );
          return { data: res.data, success: true, total: res.total };
        }}
        manualRequest
        columns={columns}
        pagination={{
          defaultPageSize: 10,
          pageSizeOptions: ['10', '50', '100', '200'],
        }}
        columnsState={rendered ? preference.endPointOwnerSearchColumnMap : {}}
        onColumnsStateChange={(map) => {
          updateColumnPreference(map);
        }}
        toolbar={{
          actions: [
            <DownloadCSVButton
              key="download"
              params={currentQueries}
              url={endpointOwnerSearchUrl}
              headers={CSVHeaders}
              handleData={handleCSVData}
              hasData={hasData}
            />,
          ],
        }}
      ></ProTable>
      <ClearPassModal
        actionRef={actionRef}
        visible={clearPassVisible}
        handleVisible={handleClearPassVisible}
      />
    </PageContainer>
  );
};

export default EndpointOwnerSearchTable;
