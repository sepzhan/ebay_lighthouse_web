import type { FieldsTransform } from '@/utils/data';
import { PreferenceSelector } from '@/utils/selectors';
import {
  callWithDebounce,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  updateUrlFilters,
} from '@/utils/utils';
import { FooterToolbar, PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { Button, Popconfirm, Space, Tag } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'umi';
import type { LocationItem, PageType } from '../data';
import {
  createLocation,
  deleteLocation,
  getTagEnum,
  locationUrl,
  queryLocation,
  updateLocation,
} from '../service';

import { fieldValueEnum } from '../const';

import Authorized from '@/components/Authorized';
import AddButton from '@/components/Buttons/AddButton';
import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import { Perm } from '@/utils/const';
import { showError } from '@/utils/errorHandle';
import TagManagement from '../components/TagManagement';
import DetailDrawer from './DetailDrawer';

const locationFieldsTransform: FieldsTransform = {
  network_code: handlePartialValueParam,
  city: handlePartialValueParam,
  address: handlePartialValueParam,
};

const CSVHeaders = [
  { label: 'Network Code', key: 'network_code' },
  { label: 'Region', key: 'region' },
  { label: 'City', key: 'city' },
  { label: 'Longitude', key: 'longitude' },
  { label: 'Latitude', key: 'latitude' },
  { label: 'WPR Code', key: 'wpr_code' },
  { label: 'Site Location Code', key: 'site_location_code' },
  { label: 'Datacenter Environment', key: 'dc_env' },
  { label: 'Address', key: 'address' },
  { label: 'Work Hours', key: 'work_hours' },
  { label: 'L2 Contact Name', key: 'contact_name' },
  { label: 'L2 Contact Email', key: 'contact_email' },
  { label: 'DL Contact', key: 'contact_group' },
  { label: 'Tags', key: 'tags' },
  { label: 'Annotation', key: 'annotation' },
  { label: 'Create Date', key: 'created_at' },
  { label: 'Last Update Date', key: 'last_updated' },
];

const handleCSVData = (data: LocationItem[]): any =>
  data.map((item) => ({
    ...item,
    tags: item.tags.map((i) => i.description).join(','),
  }));

const LocationTable: React.FC<{}> = () => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const currentPage: PageType = 'location';
  const [detailDrawerVisible, handleDetailDrawerVisible] = useState<boolean>(false);
  const [tagDrawerVisible, handleTagDrawerVisible] = useState<boolean>(false);
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<LocationItem | undefined>(undefined);
  const [selectedRowsState, setSelectedRows] = useState<LocationItem[]>([]);
  const dispatch = useDispatch();
  const preference = useSelector(PreferenceSelector);

  const [rendered, setRenderd] = useState<boolean>(false);
  useEffect(() => {
    setRenderd(true);
    loadUrlFilters(formRef);
  }, []);

  const onCreate = useCallback(async (data) => {
    await createLocation(data);
    actionRef.current?.reload();
  }, []);
  const onUpdate = useCallback(
    async (data) => {
      if (currentRow) {
        await updateLocation(currentRow.id, data);
        actionRef.current?.reload();
      }
    },
    [currentRow],
  );
  const onDelete = useCallback(async () => {
    if (currentRow) {
      await deleteLocation(currentRow.id);
      actionRef.current?.reload();
    }
  }, [currentRow]);

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { locationColumnMap: map },
      });
    },
    [dispatch],
  );

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { locationPageSize: pageSize },
      });
    },
    [dispatch],
  );

  const columns: ProColumns<LocationItem>[] = [
    {
      title: 'Network Code',
      dataIndex: 'network_code',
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
      title: 'Region',
      dataIndex: 'region',
      valueEnum: fieldValueEnum.region,
      sorter: true,
    },
    {
      title: 'City',
      dataIndex: 'city',
      sorter: true,
    },
    {
      title: 'Address',
      dataIndex: 'address',
      sorter: true,
      ellipsis: true,
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      render: (_, record) => (
        <Space wrap>
          {record.tags.map((item) => (
            <Tag key={item.name}>{item.description}</Tag>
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
      title: 'Last Update Date',
      dataIndex: 'last_updated',
      sorter: true,
      valueType: 'date',
      hideInSearch: true,
    },
    {
      title: 'Location ID',
      dataIndex: 'id',
      valueType: 'digit',
      sorter: true,
    },
  ];

  return (
    <PageContainer
      extra={[
        <Button key="suppress" onClick={() => handleTagDrawerVisible(true)}>
          Manage Tag
        </Button>,
      ]}
    >
      <ProTable<LocationItem>
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
        search={{
          labelWidth: 140,
        }}
        scroll={{ x: '100%' }}
        beforeSearchSubmit={(params) => {
          return handleQueryParamsBeforeSubmit(params, locationFieldsTransform);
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
            sorter.network_code = 'ascend';
          } else {
            sorter = { ...defaultSorter };
          }
          return queryLocation({ ...params, sorter, filter }, setCurrentQueries, setHasData);
        }}
        columns={columns}
        columnsState={{ value: rendered ? preference.locationColumnMap : {} }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100'],
          pageSize: rendered ? undefined : preference.locationPageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.locationPageSize) {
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
            <Authorized authority={Perm.CREATE_LOCATION}>
              <AddButton
                onClick={() => {
                  setCurrentRow(undefined);
                  handleDetailDrawerVisible(true);
                }}
              />
            </Authorized>,
            <DownloadCSVButton
              key="download"
              params={currentQueries}
              url={locationUrl}
              headers={CSVHeaders}
              handleData={handleCSVData}
              hasData={hasData}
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
          <Authorized authority={Perm.DELETE_LOCATION}>
            <Popconfirm
              title="Are you sure?"
              onConfirm={async () => {
                try {
                  await Promise.all(selectedRowsState.map((item) => deleteLocation(item.id)));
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
        </FooterToolbar>
      )}
      <DetailDrawer
        visible={detailDrawerVisible}
        handleVisible={handleDetailDrawerVisible}
        currentRow={currentRow}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
      <TagManagement
        visible={tagDrawerVisible}
        handleVisible={handleTagDrawerVisible}
        currentPage={currentPage}
      />
    </PageContainer>
  );
};

export default LocationTable;
