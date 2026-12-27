import AddButton from '@/components/Buttons/AddButton';
import { FooterToolbar, PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { useRequest } from '@umijs/hooks';
import type { FormInstance } from 'antd';
import { Button, Popconfirm, Space, Tag } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'umi';

import Authorized from '@/components/Authorized';
import type { CSVHeader } from '@/components/Buttons/DownloadButton';
import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import { Perm } from '@/utils/const';
import type { extraQueryParam, FieldsTransform } from '@/utils/data';
import { showError } from '@/utils/errorHandle';
import { PreferenceSelector } from '@/utils/selectors';
import {
  addExtraQuery,
  callWithDebounce,
  handleDateRangeParam,
  handleDatetimeRangeParam,
  handleLabelInValue,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  updateUrlFilters,
} from '@/utils/utils';
import TagManagement from '../components/TagManagement';
import { deviceTypeValueEnum, editableDeviceTypes, fieldValueEnum } from '../const';
import type { DeviceListItem, PageType } from '../data';
import { LocationItem } from '../data';
import {
  bulkUpdateDevice,
  createDevice,
  deleteDevice,
  deviceUrl,
  getModelEnum,
  getNetworkCodeEnum,
  getTagEnum,
  queryDevice,
  updateDevice,
} from '../service';
import BatchUpdateModal from './BatchUpdateModal';
import DeviceDetailDrawer from './DeviceDetailDrawer';
import ModelManagement from './ModelManagement';

const deviceFieldsTransform: FieldsTransform = {
  location__id: handleLabelInValue,
  uplink_hostname: handlePartialValueParam,
  device_model__id: handleLabelInValue,
  name: handlePartialValueParam,
  mgmt_ip: handlePartialValueParam,
  firmware_version: handlePartialValueParam,
  uplink_interface: handlePartialValueParam,
  created_at: handleDatetimeRangeParam,
  last_updated: handleDatetimeRangeParam,
  purchase_date: handleDateRangeParam,
  support_start_date: handleDateRangeParam,
  support_expire_date: handleDateRangeParam,
};
const handleCSVData = (data: LocationItem[]): any =>
  data.map((item) => ({
    ...item,
    tags: item.tags.map((i) => i.name).join(','),
  }));

const DeviceTable: React.FC<{ fields: string[]; type: string }> = ({ fields, type }) => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const currentPage: PageType = 'device';
  const [detailDrawerVisible, handleDetailDrawerVisible] = useState<boolean>(false);
  const [modelDrawerVisible, handleModelDrawerVisible] = useState<boolean>(false);
  const [tagDrawerVisible, handleTagDrawerVisible] = useState<boolean>(false);
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<DeviceListItem | undefined>(undefined);
  const [selectedRowsState, setSelectedRows] = useState<DeviceListItem[]>([]);
  const [changeStatusModalVisible, handleChangeStatusModalVisible] = useState<boolean>(false);
  const preference = useSelector(PreferenceSelector);
  const dispatch = useDispatch();

  const [rendered, setRenderd] = useState<boolean>(false);
  useEffect(() => {
    setRenderd(true);
    loadUrlFilters(formRef);
  }, []);

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { deviceColumnMap: { ...preference.deviceColumnMap, [type]: map } },
      });
    },
    [preference, type, dispatch],
  );

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { devicePageSize: pageSize },
      });
    },
    [dispatch],
  );

  const {
    data: networkCodeEnum,
    run: runGetNetworkCodeEnum,
    loading: networkCodeEnumLoading,
  } = useRequest(getNetworkCodeEnum, {
    debounceInterval: 500,
    manual: true,
  });

  const {
    data: modelEnum,
    run: runGetModelEnum,
    loading: modelEnumLoading,
  } = useRequest(async (keyWords) => await getModelEnum('device', keyWords), {
    debounceInterval: 500,
    manual: true,
  });

  const onCreate = useCallback(async (data: Partial<DeviceListItem>) => {
    if ('location__network_code' in data) {
      // @ts-ignore
      data.location = data.location__network_code;
      delete data.location__network_code;
    }
    if ('device_model__pid' in data) {
      // @ts-ignore
      data.device_model = data.device_model__pid;
      delete data.device_model__pid;
    }
    await createDevice(data);
    actionRef.current?.reload();
  }, []);

  const onUpdate = useCallback(
    async (data) => {
      if (currentRow) {
        const info = await updateDevice(currentRow.id, data);
        actionRef.current?.reload();
        return info;
      }
      return null;
    },
    [currentRow],
  );

  const onBatchUpdate = useCallback(
    async (data) => {
      if (selectedRowsState.length > 0) {
        const bulkUpdateData = [];
        for (let DeviceNum = 0; DeviceNum < selectedRowsState.length; DeviceNum++) {
          const singleRowData = Object.assign({}, data);
          singleRowData.id = selectedRowsState.map((item) => item.id)[DeviceNum];
          bulkUpdateData.push(singleRowData);
        }
        await Promise.all(await bulkUpdateDevice(bulkUpdateData));
        actionRef.current?.reload();
      }
    },
    [selectedRowsState],
  );

  const onDelete = useCallback(async () => {
    if (currentRow) {
      await deleteDevice(currentRow.id);
      actionRef.current?.reload();
    }
  }, [currentRow]);

  const extraQueryParams: extraQueryParam[] = [
    {
      key: 'dev_class',
      condition: 'addIfNotExists',
      value: Object.keys(deviceTypeValueEnum[type]),
    },
  ];

  const allColumns: ProColumns<DeviceListItem>[] = [
    {
      title: 'Hostname',
      dataIndex: 'name',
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
      title: 'Network Code',
      dataIndex: 'location__id',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        labelInValue: true,
        showSearch: true,
        options: networkCodeEnum,
        onSearch: runGetNetworkCodeEnum,
        loading: networkCodeEnumLoading,
      },
      hideInTable: true,
    },
    {
      title: 'Network Code',
      dataIndex: 'location__network_code',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Region',
      dataIndex: 'location__region',
      valueEnum: fieldValueEnum.region,
      sorter: true,
    },
    {
      title: 'Device Type',
      dataIndex: 'dev_class',
      sorter: true,
      valueEnum: deviceTypeValueEnum[type],
      fieldProps: { mode: 'multiple' },
    },
    {
      title: 'Serial Number',
      dataIndex: 'serial_number',
      sorter: true,
    },

    {
      title: 'Management IP',
      dataIndex: 'mgmt_ip',
      sorter: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      sorter: true,
      valueEnum: fieldValueEnum.status,
      fieldProps: { mode: 'multiple' },
      onCell: () => ({ style: { whiteSpace: 'nowrap' } }),
    },
    {
      title: 'AP Count',
      dataIndex: 'wlc_connected_ap_num',
      hideInSearch: true,
    },
    {
      title: 'Vendor',
      dataIndex: 'vendor',
      sorter: true,
    },
    {
      title: 'MAC',
      dataIndex: 'mgmt_mac',
      sorter: true,
    },
    {
      title: 'Associated WLC',
      dataIndex: 'controller_name',
      sorter: true,
    },
    {
      title: 'Connected Device',
      dataIndex: 'uplink_hostname',
      sorter: true,
    },
    {
      title: 'Connected Interface',
      dataIndex: 'uplink_interface',
      sorter: true,
    },
    {
      title: 'Ethernet MAC',
      dataIndex: 'ethernet_mac',
      sorter: true,
    },
    {
      title: 'WiFi MAC',
      dataIndex: 'wifi_mac',
      sorter: true,
    },
    {
      title: 'Model',
      dataIndex: 'device_model__pid',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Model',
      dataIndex: 'device_model__id',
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
      title: 'Image Version',
      dataIndex: 'firmware_version',
      sorter: true,
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      render: (_, record) => (
        <Space wrap>
          {record.tags.map((item) => (
            <Tag key={item.name}>{item.name}</Tag>
          ))}
        </Space>
      ),
      hideInSearch: true,
    },
    {
      title: 'Tags',
      dataIndex: 'tags__id',
      valueType: 'select',
      request: async ({ keyWords }) => await getTagEnum(keyWords, currentPage),
      fieldProps: { mode: 'multiple' },
      // conflict with location
      params: { timestamp: Math.random() },
      hideInTable: true,
    },
  ];

  let columns: ProColumns<DeviceListItem>[] = allColumns.filter((item) =>
    fields.includes(item.dataIndex as string),
  );

  columns = columns.concat([
    {
      title: 'CR No.',
      dataIndex: 'cr_number',
      hideInTable: true,
    },
    {
      title: 'Scheduled CR End Time',
      dataIndex: 'cr_end_datetime',
      valueType: 'dateTime',
      hideInTable: true,
      hideInSearch: true,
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
      title: 'Device ID',
      dataIndex: 'id',
      valueType: 'digit',
      sorter: true,
    },
  ]);

  return (
    <PageContainer
      extra={[
        <div>
          <Button
            key="manage-model"
            style={{ marginRight: 10 }}
            onClick={() => handleModelDrawerVisible(true)}
          >
            Manage Model
          </Button>
          <Button key="suppress" onClick={() => handleTagDrawerVisible(true)}>
            Manage Tag
          </Button>
        </div>,
      ]}
    >
      <ProTable<DeviceListItem>
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
        search={{
          labelWidth: 140,
        }}
        scroll={{ x: '100%' }}
        beforeSearchSubmit={(params) => {
          addExtraQuery(params, extraQueryParams);
          return handleQueryParamsBeforeSubmit(params, deviceFieldsTransform);
        }}
        rowSelection={{
          onChange: (_, selectedRows) => setSelectedRows(selectedRows),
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
          return queryDevice({ ...params, sorter, filter }, setCurrentQueries, setHasData);
        }}
        columns={columns}
        columnsState={{ value: rendered ? preference.deviceColumnMap[type] || {} : {} }}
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
        onColumnsStateChange={(map) => {
          updateColumnPreference(map);
        }}
        toolbar={{
          actions: [
            !['lwap', 'wlc', 'all'].includes(type) && (
              <Authorized authority={Perm.CREATE_DEVICE}>
                <AddButton
                  onClick={() => {
                    setCurrentRow(undefined);
                    handleDetailDrawerVisible(true);
                  }}
                />
              </Authorized>
            ),
            <DownloadCSVButton
              key="download"
              params={currentQueries}
              hasData={hasData}
              url={deviceUrl}
              handleData={handleCSVData}
              headers={
                columns
                  .filter(
                    (item) =>
                      !item.hideInTable ||
                      ['cr_number', 'cr_end_datetime', 'tags'].includes(item.dataIndex as string),
                  )
                  .map((item) => ({ label: item.title, key: item.dataIndex })) as CSVHeader[]
              }
            />,
          ],
        }}
      />
      {selectedRowsState?.length > 0 && (
        <FooterToolbar
          extra={
            <div>
              Selected <a style={{ fontWeight: 600 }}>{selectedRowsState.length}</a>{' '}
              items&nbsp;&nbsp;
            </div>
          }
        >
          <Authorized
            key="change-status"
            authority={[Perm.UPDATE_DEVICE, Perm.UPDATE_DEVICE_PART, Perm.UPDATE_DEVICE_LIMIT]}
          >
            <Button type="primary" onClick={() => handleChangeStatusModalVisible(true)}>
              Change Status
            </Button>
          </Authorized>
          {editableDeviceTypes.includes(type) && (
            <Authorized key="delete" authority={Perm.DELETE_DEVICE}>
              <Popconfirm
                title="Are you sure?"
                onConfirm={async () => {
                  try {
                    await Promise.all(selectedRowsState.map((item) => deleteDevice(item.id)));
                    setSelectedRows([]);
                    actionRef.current?.reloadAndRest?.();
                  } catch (e) {
                    showError(e);
                    throw e;
                  }
                }}
              >
                <Button danger type="primary">
                  Delete
                </Button>
              </Popconfirm>
            </Authorized>
          )}
        </FooterToolbar>
      )}
      <DeviceDetailDrawer
        fields={fields}
        type={type}
        visible={detailDrawerVisible}
        handleVisible={handleDetailDrawerVisible}
        deviceID={currentRow?.id}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
      <BatchUpdateModal
        visible={changeStatusModalVisible}
        handleVisible={handleChangeStatusModalVisible}
        onUpdate={onBatchUpdate}
        batch={selectedRowsState}
      />
      <ModelManagement
        type="device"
        visible={modelDrawerVisible}
        handleVisible={handleModelDrawerVisible}
      />
      <TagManagement
        visible={tagDrawerVisible}
        handleVisible={handleTagDrawerVisible}
        currentPage={currentPage}
      />
    </PageContainer>
  );
};

export default DeviceTable;
