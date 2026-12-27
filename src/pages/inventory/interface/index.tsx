import React, { useState, useRef, useEffect, useCallback } from 'react';
import moment from 'moment';
import { useDispatch, useSelector } from 'umi';
import { PageContainer, FooterToolbar } from '@ant-design/pro-layout';
import ProTable from '@ant-design/pro-table';
import { Popover, Tooltip, Button } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import type { FormInstance } from 'antd';
import type { ProColumns, ActionType } from '@ant-design/pro-table';
import type { InterfaceListItem, PageType } from '../data';
import {
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  updateUrlFilters,
  loadUrlFilters,
  callWithDebounce,
} from '@/utils/utils';
import type { FieldsTransform } from '@/utils/data';
import { PreferenceSelector } from '@/utils/selectors';
import { queryInterface, interfaceUrl, updateInterface } from '../service';

import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import { Wrench } from '@/components/Icon';
import BatchUpdateModal from './BatchUpdateModal';
import styles from './styles.less';
import Authorized from '@/components/Authorized';
import { Perm } from '@/utils/const';
import TagManagement from '../components/TagManagement';

const moduleFieldsTransform: FieldsTransform = {
  name: handlePartialValueParam,
  description: handlePartialValueParam,
  location: handlePartialValueParam,
  device_name: handlePartialValueParam,
  module: handlePartialValueParam,
  speed: handlePartialValueParam,
  duplex: handlePartialValueParam,
};

const moduleCSVHeaders = [
  { label: 'Name', key: 'name' },
  { label: 'Description', key: 'description' },
  { label: 'Network Code', key: 'location' },
  { label: 'Device', key: 'device_name' },
  { label: 'Type', key: 'type' },
  { label: 'Layer Type', key: 'layer' },
  { label: 'Layer2 Type', key: 'l2_type' },
  { label: 'Admin Status', key: 'ad_status' },
  { label: 'Operational Status', key: 'op_status' },
  { label: 'Speed', key: 'speed' },
  { label: 'Duplex', key: 'duplex' },
  { label: 'Vlan List', key: 'vlan_list' },
  { label: 'Ip', key: 'ip_addr' },
];

const handleCSVData = (data: InterfaceListItem[]): any =>
  data.map((item) => ({
    ...item,
    ad_status: item.ad_status ? 'Up' : 'Down',
    op_status: item.op_status ? 'Up' : 'Down',
  }));

const InterfaceTable: React.FC<{}> = () => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const currentPage: PageType = 'interface';
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selectedRowsState, setSelectedRows] = useState<InterfaceListItem[]>([]);
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const dispatch = useDispatch();
  const preference = useSelector(PreferenceSelector);
  const [tagDrawerVisible, handleTagDrawerVisible] = useState<boolean>(false);

  const [rendered, setRenderd] = useState<boolean>(false);
  useEffect(() => {
    setRenderd(true);
    loadUrlFilters(formRef);
  }, []);

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { interfaceColumnMap: map },
      });
    },
    [dispatch],
  );

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { interfacePageSize: pageSize },
      });
    },
    [dispatch],
  );

  const updateMaintain = useCallback(
    async (data) => {
      if (selectedRowsState.length > 0) {
        await Promise.all(selectedRowsState.map((item) => updateInterface(item.id, data)));
        actionRef.current?.reload();
      }
    },
    [selectedRowsState],
  );

  const columns: ProColumns<InterfaceListItem>[] = [
    {
      title: 'Device',
      dataIndex: 'device_name',
      sorter: true,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      sorter: true,
    },
    {
      title: 'Ip',
      dataIndex: 'ip_addr',
      sorter: true,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      sorter: true,
    },
    {
      title: 'Network Code',
      dataIndex: 'location',
      sorter: true,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      valueEnum: {
        physical: { text: 'Physical' },
        logical: { text: 'Logical' },
      },
    },
    {
      title: 'Layer Type',
      dataIndex: 'layer',
      valueEnum: {
        L2: { text: 'L2' },
        L3: { text: 'L3' },
      },
    },
    {
      title: 'Layer2 Type',
      dataIndex: 'l2_type',
      valueEnum: {
        trunk: { text: 'Trunk' },
        access: { text: 'Access' },
      },
      render: (dom, entity) =>
        entity.vlan_list ? (
          <Popover trigger="click" content={entity.vlan_list}>
            <a>{dom}</a>
          </Popover>
        ) : (
          dom
        ),
    },
    {
      title: 'Admin Status',
      dataIndex: 'ad_status',
      valueEnum: {
        true: { text: 'Up', status: 'Success' },
        false: { text: 'Down', status: 'Default' },
      },
    },
    {
      title: 'Operational Status',
      dataIndex: 'op_status',
      valueEnum: {
        true: { text: 'Up', status: 'Success' },
        false: { text: 'Down', status: 'Default' },
      },
    },
    {
      title: 'Maintain',
      dataIndex: 'is_maintain',
      sorter: true,
      valueEnum: {
        true: { text: 'Yes' },
        false: { text: 'No' },
      },
      render: (_, record) => {
        if (!record.is_maintain) {
          return null;
        }
        const tooltipTitle = (
          <div>
            <p>CR No.: {record.cr_number}</p>
            <p>CR End: {moment(record.cr_end_datetime).format('YYYY-MM-DD HH:mm:ss')}</p>
          </div>
        );
        return (
          <div>
            <Wrench className={styles.wrench} />
            <Tooltip title={tooltipTitle}>
              <InfoCircleOutlined className={styles.wrenchInfo} />
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: 'Speed',
      dataIndex: 'speed',
      tooltip: '<Actual>/<Configured>',
      hideInSearch: true,
    },
    {
      title: 'Duplex',
      dataIndex: 'duplex',
      tooltip: '<Actual>/<Configured>',
      hideInSearch: true,
    },
    // {
    //   title: 'Tags',
    //   dataIndex: 'tags',
    //   render: (_, record) => (
    //     <Space wrap>
    //       {record.tags.map((item) => (
    //         <Tag key={item.name}>{item.description}</Tag>
    //       ))}
    //     </Space>
    //   ),
    //   hideInSearch: true,
    // },
    // {
    //   title: 'Tags',
    //   dataIndex: 'tags__id',
    //   valueType: 'select',
    //   request: async ({ keyWords }) => await getTagEnum(keyWords, currentPage),
    //   fieldProps: { mode: 'multiple' },
    //   // conflict with location
    //   params: { timestamp: Math.random() },
    //   hideInTable: true,
    // },
    {
      title: 'Interface ID',
      dataIndex: 'id',
      valueType: 'digit',
      sorter: true,
    },
  ];

  return (
    <PageContainer
    // extra={[
    //   <Button key="suppress" onClick={() => handleTagDrawerVisible(true)}>
    //     Manage Tag
    //   </Button>,
    // ]}
    >
      <ProTable<InterfaceListItem>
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
          return queryInterface({ ...params, sorter, filter }, setCurrentQueries, setHasData);
        }}
        columns={columns}
        columnsState={{ value: rendered ? preference.interfaceColumnMap : {} }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100'],
          pageSize: rendered ? undefined : preference.interfacePageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.interfacePageSize) {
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
              url={interfaceUrl}
              headers={moduleCSVHeaders}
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
          <Authorized key="maintain" authority={Perm.UPDATE_INTERFACE_PART}>
            <Button type="primary" onClick={() => setModalVisible(true)}>
              Maintain
            </Button>
          </Authorized>
        </FooterToolbar>
      )}
      <BatchUpdateModal
        visible={modalVisible}
        handleVisible={setModalVisible}
        onUpdate={updateMaintain}
      />
      <TagManagement
        visible={tagDrawerVisible}
        handleVisible={handleTagDrawerVisible}
        currentPage={currentPage}
      />
    </PageContainer>
  );
};

export default InterfaceTable;
