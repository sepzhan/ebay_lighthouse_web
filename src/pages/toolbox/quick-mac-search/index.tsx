import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import type { FieldsTransform, ParamHandler } from '@/utils/data';
import { PreferenceSelector } from '@/utils/selectors';
import {
  convertLastSyncTime,
  handleMACParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  macReg,
  updateUrlFilters,
} from '@/utils/utils';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'umi';
import { macSearchPlaceholder } from '../const';
import type { MacItem } from '../data';
import { MACUrl, queryMAC } from '../service';

const handleBoolOptionsParam: ParamHandler = (oldParams, newParams, field) => {
  if (oldParams[field].includes('is_expired')) newParams.is_expired = false;
  if (oldParams[field].includes('is_not_trunk')) newParams.is_not_trunk = true;
};

const fieldsTransform: FieldsTransform = {
  mac_addr: handleMACParam,
  boolOptions: handleBoolOptionsParam,
};

const CSVHeaders = [
  { label: 'MAC', key: 'mac_addr' },
  { label: 'Device Name', key: 'device_name' },
  { label: 'Interface Name', key: 'interface_name' },
  { label: 'Interface Description', key: 'description' },
  { label: 'VLAN', key: 'vlan' },
  { label: 'Time Stamp', key: 'last_sync_time' },
];

const handleCSVData = (data: MacItem[]): any => {
  return data.map((item) => ({
    ...item,
    last_sync_time: convertLastSyncTime(item.last_sync_time),
  }));
};

const QuickMacSearchTable: React.FC<{}> = () => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const dispatch = useDispatch();
  const preference = useSelector(PreferenceSelector);

  const [rendered, setRendered] = useState<boolean>(false);
  useEffect(() => {
    setRendered(true);
    loadUrlFilters(formRef);
  }, []);

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { quickMacSearchColumnMap: map },
      });
    },
    [dispatch],
  );

  const columns: ProColumns<MacItem>[] = [
    {
      title: 'MAC',
      dataIndex: 'mac_addr',
      sorter: true,
      fieldProps: {
        placeholder: macSearchPlaceholder,
      },
      formItemProps: {
        rules: [
          { required: true },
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
      title: 'Device Name',
      dataIndex: 'device_name',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Interface Name',
      dataIndex: 'interface_name',
      hideInSearch: true,
    },
    {
      title: 'Interface Description',
      dataIndex: 'description',
      hideInSearch: true,
    },
    {
      title: 'VLAN',
      dataIndex: 'vlan',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: 'Time Stamp',
      dataIndex: 'last_sync_time',
      sorter: true,
      hideInSearch: true,
      renderText: (text) => convertLastSyncTime(text),
    },
    {
      title: '',
      dataIndex: 'boolOptions',
      hideInTable: true,
      valueType: 'checkbox',
      initialValue: ['is_not_trunk'],
      valueEnum: { is_expired: { text: 'Latest Item' }, is_not_trunk: { text: 'Non-Trunk Item' } },
    },
  ];

  return (
    <PageContainer>
      <ProTable<MacItem>
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
        search={{
          labelWidth: 'auto',
          span: 8,
        }}
        scroll={{ x: '100%' }}
        form={{
          ignoreRules: false,
        }}
        beforeSearchSubmit={(params) => {
          params.mac_addr = params.mac_addr.trim().split(/\s+/).join(',');
          return handleQueryParamsBeforeSubmit(params, fieldsTransform);
        }}
        onSubmit={(params) => {
          updateUrlFilters(params);
        }}
        onReset={() => updateUrlFilters({})}
        request={(params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.last_sync_time = 'descend';
          } else {
            sorter = { ...defaultSorter };
          }
          return queryMAC({ ...params, sorter, filter }, setCurrentQueries, setHasData);
        }}
        manualRequest
        columns={columns}
        pagination={{ defaultPageSize: 50, pageSizeOptions: ['10', '50', '100', '200'] }}
        columnsState={rendered ? preference.quickMacSearchColumnMap : {}}
        onColumnsStateChange={(map) => {
          updateColumnPreference(map);
        }}
        toolbar={{
          actions: [
            <DownloadCSVButton
              key="download"
              params={currentQueries}
              url={MACUrl}
              headers={CSVHeaders}
              handleData={handleCSVData}
              hasData={hasData}
            />,
          ],
        }}
      />
    </PageContainer>
  );
};

export default QuickMacSearchTable;
