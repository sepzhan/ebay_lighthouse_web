import { EnvConfigSelector, PreferenceSelector } from '@/utils/selectors';
import { callWithDebounce } from '@/utils/utils';
import { useDispatch } from '@@/exports';
import { EyeOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Input, Tag } from 'antd';
import moment from 'moment';
import type { MutableRefObject } from 'react';
import React, { useCallback, useState } from 'react';
import { useSelector } from 'umi';
import { mappingColors, ztoMappingStatus, ztoWorkflowStatusEnum } from '../const';
import type { EventApproveType, ZTOProvisioningTableItem } from '../data';
import { queryZtoProvisioningRecord } from '../service';
import { getWorkFlowStatusEnum } from '../utils';
const { Search } = Input;
declare type ZTOPortProvisioningProps = {
  setEventID: (eventID: number | null) => void;
  setEventDetailShow: (visible: boolean) => void;
  setEventStatus: (eventStatus: EventApproveType) => void;
  setWorkflowID: (workflowID: number | null) => void;
  handleWorkflowModalVisible: (visible: boolean) => void;
  filterData: any;
  rendered: boolean;
  actionRef: MutableRefObject<ActionType | undefined>;
};

const ZTOPortProvisioningTable: React.FC<ZTOPortProvisioningProps> = ({
  setEventID,
  setEventDetailShow,
  setEventStatus,
  setWorkflowID,
  handleWorkflowModalVisible,
  filterData,
  rendered,
  actionRef,
}) => {
  const { snowUrl } = useSelector(EnvConfigSelector);
  const [tableData, setTableData] = useState<ZTOProvisioningTableItem[]>([]);
  const preference = useSelector(PreferenceSelector);
  const dispatch = useDispatch();
  const [searchRequesterValue, setSearchRequester] = useState<string>('');
  const [searchNetworkName, setSearchNetworkName] = useState<string>('');
  const [searchCrNumberValue, setSearchCRNumber] = useState<string>('');
  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { ztoProvisioningColumnMap: pageSize },
      });
    },
    [dispatch],
  );

  const configFlowColumns: ProColumns<ZTOProvisioningTableItem>[] = [
    {
      title: 'Create Time',
      dataIndex: 'created_at',
      sorter: true,
      hideInSearch: true,
      render: (text, record) => moment(record.created_at).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: 'Action Type',
      dataIndex: 'operation_type',
      sorter: true,
      hideInSearch: true,
    },
    {
      title: () => {
        return (
          <>
            <span>Requester</span>
            <Search
              style={{ width: 150, marginLeft: 10 }}
              onSearch={(e) => {
                setSearchRequester(e);
                actionRef.current?.reload();
              }}
            />
          </>
        );
      },
      dataIndex: 'requester',
      hideInSearch: true,
      width: 260,
    },
    {
      title: () => {
        return (
          <>
            <span>Network Name</span>
            <Search
              style={{ width: 150, marginLeft: 10 }}
              onSearch={(e) => {
                setSearchNetworkName(e);
                actionRef.current?.reload();
              }}
            />
          </>
        );
      },
      dataIndex: 'network_name',
      hideInSearch: true,
      render: (text, record) => (
        <a
          onClick={() => {
            if (record.event) {
              setEventID(record.event);
              setEventDetailShow(true);
              setEventStatus({
                approve_status: record.approve_status,
                flow_status: record.flow_status,
                workflow: record.workflow,
                node_index: record.current_node_index,
              });
            }
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Workflow Status',
      dataIndex: 'workflow__status',
      hideInSearch: true,
      filterMultiple: false,
      filters: true,
      valueEnum: ztoWorkflowStatusEnum,
      render: (text, record) => {
        if (record.node_status === null) {
          return <div>-</div>;
        } else {
          const status =
            record.node_status === 'waiting_for_approve' && record.flow_status === 'running'
              ? record.node_status
              : record.flow_status;
          return (
            <div>
              <Tag color={mappingColors[`${status}`]}>{ztoMappingStatus[`${status}`]}</Tag>
              <EyeOutlined
                style={{ marginLeft: 5 }}
                onClick={async () => {
                  setWorkflowID(record.workflow);
                  handleWorkflowModalVisible(true);
                }}
              />
            </div>
          );
        }
      },
    },
    {
      title: () => {
        return (
          <>
            <span>CHG number</span>
            <Search
              style={{ width: 150, marginLeft: 10 }}
              onSearch={(e) => {
                setSearchCRNumber(e);
                actionRef.current?.reload();
              }}
            />
          </>
        );
      },
      dataIndex: 'cr_number',
      hideInSearch: true,
      render: (text) =>
        text !== '-' ? (
          <a
            href={`${snowUrl}nav_to.do?uri=/change_request.do?sysparm_query=number=${text}&sysparm_view=Standard`}
            target="_blank"
            rel="noreferrer"
          >
            {text}
          </a>
        ) : (
          text
        ),
    },
  ];

  return (
    <ProTable<ZTOProvisioningTableItem>
      actionRef={actionRef}
      search={false}
      rowKey="id"
      dataSource={tableData}
      request={async (params, defaultSorter, filter) => {
        let sorter: Record<string, 'descend' | 'ascend' | null> = {};
        if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
          sorter.last_updated = 'descend';
        } else {
          sorter = { ...defaultSorter };
        }
        params.requester__icontains = searchRequesterValue;
        params.cr_number__in = searchCrNumberValue;
        params.network_name__icontains = searchNetworkName;
        if (searchCrNumberValue !== '' || searchRequesterValue !== '' || searchNetworkName !== '') {
          params.page = 1;
        }
        if (filter.workflow__status?.length) {
          if (filter.workflow__status?.includes('pending')) {
            params.node_status = getWorkFlowStatusEnum(filter.workflow__status);
            params.workflow__status = 'running';
          } else if (
            filter.workflow__status?.includes('good_end') ||
            filter.workflow__status?.includes('error_paused')
          ) {
            params.workflow__status__in = getWorkFlowStatusEnum(filter.workflow__status);
          } else {
            params.workflow__status = getWorkFlowStatusEnum(filter.workflow__status);
          }
        }
        const result = await queryZtoProvisioningRecord({
          ...params,
          sorter,
          filter,
          ...filterData,
        });
        setTableData(result.data);
        return { data: result.data, success: true, total: result.total };
      }}
      columns={configFlowColumns}
      pagination={{
        pageSizeOptions: ['10', '20', '50', '100'],
        pageSize: rendered ? undefined : preference.ztoProvisioningPageSize,
        onChange: (_, pageSize) => {
          if (pageSize !== preference.ztoProvisioningPageSize) {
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

export default ZTOPortProvisioningTable;
