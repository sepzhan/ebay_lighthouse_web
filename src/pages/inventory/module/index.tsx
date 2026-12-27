import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import type { FieldsTransform } from '@/utils/data';
import { PreferenceSelector } from '@/utils/selectors';
import {
  callWithDebounce,
  handleDateRangeParam,
  handleDatetimeRangeParam,
  handleLabelInValue,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  updateUrlFilters,
} from '@/utils/utils';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { useRequest } from '@umijs/hooks';
import type { FormInstance } from 'antd';
import { Button } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'umi';
import ModelManagement from '../components/ModelManagement';
import { fieldValueEnum } from '../const';
import type { ModuleListItem } from '../data';
import { getModelEnum, moduleReportUrl, queryModule, updateModule } from '../service';
import DetailDrawer from './DetailDrawer';
// import styles from './index.less';

// const { Option } = Select;

const moduleFieldsTransform: FieldsTransform = {
  device__name: handlePartialValueParam,
  model__id: handleLabelInValue,
  name: handlePartialValueParam,
  model__eol: handleDateRangeParam,
  model__eos: handleDateRangeParam,
  model__eosw: handleDateRangeParam,
  model__eovs: handleDateRangeParam,
  created_at: handleDatetimeRangeParam,
  last_updated: handleDatetimeRangeParam,
  support_expire_date: handleDateRangeParam,
};

const moduleCSVHeaders = [
  { label: 'Hostname', key: 'device__name' },
  { label: 'Device Type', key: 'device__dev_class' },
  { label: 'Device Model', key: 'device__device_model__pid' },
  { label: 'Device Serial Number', key: 'device__serial_number' },
  { label: 'Port', key: 'name' },
  { label: 'Module Serial Number', key: 'serial_number' },
  { label: 'Model/PID', key: 'model__pid' },
  // { label: 'Host Status', key: 'status' },
  { label: 'EOL', key: 'model__eol' },
  { label: 'EOS', key: 'model__eos' },
  { label: 'EOVS', key: 'model__eovs' },
  { label: 'EOSW', key: 'model__eosw' },
  { label: 'Missing', key: 'is_missing' },
  { label: 'Create Date', key: 'created_at' },
  { label: 'Last Update Date', key: 'last_updated' },
  { label: 'Purchase Date', key: 'purchase_date' },
  { label: 'Support Start Date', key: 'support_start_date' },
  { label: 'Support Expire Date', key: 'support_expire_date' },
];

const ModuleTable: React.FC<{}> = () => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const [detailDrawerVisible, handleDetailDrawerVisible] = useState<boolean>(false);
  const [modelDrawerVisible, handleModelDrawerVisible] = useState<boolean>(false);
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<ModuleListItem | undefined>(undefined);
  const dispatch = useDispatch();
  const preference = useSelector(PreferenceSelector);

  const [rendered, setRenderd] = useState<boolean>(false);
  useEffect(() => {
    setRenderd(true);
    loadUrlFilters(formRef);
  }, []);

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { moduleColumnMap: map },
      });
    },
    [dispatch],
  );

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { modulePageSize: pageSize },
      });
    },
    [dispatch],
  );

  const {
    data: modelEnum,
    run: runGetModelEnum,
    loading: modelEnumLoading,
  } = useRequest(async (keyWords: string) => await getModelEnum('module', keyWords), {
    debounceInterval: 500,
    manual: true,
  });
  // const { data: deviceEnum, run: runGetDeviceEnum, loading: deviceEnumLoading } = useRequest(
  //   async (keyWords: string) => await getDeviceEnum(keyWords),
  //   {
  //     debounceInterval: 500,
  //     manual: true,
  //   },
  // );

  const onUpdate = useCallback(
    async (data) => {
      if (currentRow) {
        await updateModule(currentRow.id, data);
        actionRef.current?.reload();
      }
    },
    [currentRow],
  );

  const columns: ProColumns<ModuleListItem>[] = [
    {
      title: 'Hostname',
      dataIndex: 'device__name',
      sorter: true,
      // hideInSearch: true,
    },
    // {
    //   title: 'Hostname',
    //   dataIndex: 'device__id',
    //   hideInTable: true,
    // valueType: 'select',
    // renderFormItem: () => (
    //   <Select
    //     mode="multiple"
    //     labelInValue
    //     showSearch
    //     allowClear
    //     onSearch={runGetDeviceEnum}
    //     loading={deviceEnumLoading}
    //     optionLabelProp="label"
    //     filterOption={false}
    //   >
    //     {deviceEnum?.map(({ label, value, status, serial_number }) => (
    //       <Option key={value} value={value} label={label}>
    //         <div className={styles.deviceEnumOptionLabel}>
    //           <Badge status={fieldValueEnum.status[status].status} />
    //           <span>{label}</span>
    //           <code>{serial_number}</code>
    //         </div>
    //       </Option>
    //     ))}
    //   </Select>
    // ),
    // },
    {
      title: 'Port',
      dataIndex: 'name',
      sorter: true,
    },
    {
      title: 'Missing',
      dataIndex: 'is_missing',
      sorter: true,
      valueEnum: {
        true: { text: 'Yes' },
        false: { text: 'No' },
      },
    },
    {
      title: 'Model/PID',
      dataIndex: 'model__pid',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Model/PID',
      dataIndex: 'model__id',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        labelInValue: true,
        showSearch: true,
        options: modelEnum,
        onSearch: runGetModelEnum,
        loading: modelEnumLoading,
      },
      hideInTable: true,
    },
    {
      title: 'Serial Number',
      dataIndex: 'serial_number',
      sorter: true,
      render: (dom, record) => (
        <a
          onClick={() => {
            setCurrentRow(record);
            handleDetailDrawerVisible(true);
          }}
        >
          {dom}
        </a>
      ),
    },
    {
      title: 'Host Status',
      dataIndex: 'status',
      hideInTable: true,
      sorter: true,
      fieldProps: { mode: 'multiple' },
      valueEnum: fieldValueEnum.status,
      onCell: () => ({ style: { whiteSpace: 'nowrap' } }),
    },
    {
      title: 'EOL',
      dataIndex: 'model__eol',
      sorter: true,
      valueType: 'date',
      hideInSearch: true,
    },
    {
      title: 'EOL',
      dataIndex: 'model__eol',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: 'EOS',
      dataIndex: 'model__eos',
      sorter: true,
      valueType: 'date',
      hideInSearch: true,
    },
    {
      title: 'EOS',
      dataIndex: 'model__eos',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: 'EOVS',
      dataIndex: 'model__eovs',
      sorter: true,
      valueType: 'date',
      hideInSearch: true,
    },
    {
      title: 'EOVS',
      dataIndex: 'model__eovs',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: 'EOSW',
      dataIndex: 'model__eosw',
      sorter: true,
      valueType: 'date',
      hideInSearch: true,
    },
    {
      title: 'EOSW',
      dataIndex: 'model__eosw',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: 'Create Date',
      dataIndex: 'created_at',
      sorter: true,
      valueType: 'date',
      hideInSearch: true,
    },
    {
      title: 'Create Date',
      dataIndex: 'created_at',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: 'Last Update Date',
      dataIndex: 'last_updated',
      sorter: true,
      valueType: 'date',
      hideInSearch: true,
    },
    {
      title: 'Last Update Date',
      dataIndex: 'last_updated',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: 'Purchase Date',
      dataIndex: 'purchase_date',
      valueType: 'date',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Support Start Date',
      dataIndex: 'support_start_date',
      valueType: 'date',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Support Expire Date',
      dataIndex: 'support_expire_date',
      valueType: 'date',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Support Expire Date',
      dataIndex: 'support_expire_date',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: 'Module ID',
      dataIndex: 'id',
      valueType: 'digit',
      sorter: true,
    },
  ];

  return (
    <PageContainer
      extra={[
        <Button key="manage-model" onClick={() => handleModelDrawerVisible(true)}>
          Manage Model
        </Button>,
      ]}
    >
      <ProTable<ModuleListItem>
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
        search={{
          labelWidth: 140,
        }}
        scroll={{ x: '100%' }}
        beforeSearchSubmit={(params) => {
          return handleQueryParamsBeforeSubmit(params, moduleFieldsTransform);
        }}
        onSubmit={(params) => {
          updateUrlFilters(params);
        }}
        onReset={() => updateUrlFilters({})}
        request={(params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.serial_number = 'ascend';
          } else {
            sorter = { ...defaultSorter };
          }
          return queryModule({ ...params, sorter, filter }, setCurrentQueries, setHasData);
        }}
        columns={columns}
        columnsState={{ value: rendered ? preference.moduleColumnMap : {} }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100'],
          pageSize: rendered ? undefined : preference.modulePageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.modulePageSize) {
              callWithDebounce(
                async () => updatePageSizePreference(pageSize),
                'updatePageSizePreference',
                500,
              );
            }
          },
        }}
        onColumnsStateChange={(map) => {
          updateColumnPreference(map);
        }}
        toolbar={{
          actions: [
            <DownloadCSVButton
              key="download"
              params={currentQueries}
              url={moduleReportUrl}
              headers={moduleCSVHeaders}
              hasData={hasData}
            />,
          ],
        }}
      />
      <DetailDrawer
        visible={detailDrawerVisible}
        handleVisible={(visible: boolean) => {
          if (!visible) setCurrentRow(undefined);
          handleDetailDrawerVisible(visible);
        }}
        currentRow={currentRow}
        onUpdate={onUpdate}
      />
      <ModelManagement
        type="module"
        visible={modelDrawerVisible}
        handleVisible={handleModelDrawerVisible}
      />
    </PageContainer>
  );
};

export default ModuleTable;
