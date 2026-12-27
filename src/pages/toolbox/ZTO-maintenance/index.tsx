import LBCertRenewalDetailModal from '@/pages/automation-center/lb-cert-renewal/LBCertRenewalDetailModal';
import { PreferenceSelector } from '@/utils/selectors';
import { callWithDebounce } from '@/utils/utils';
import { useDispatch } from '@@/exports';
import {
  CloseCircleOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Form, Input, Popconfirm, Tag, Tooltip } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'umi';
import {
  deviceTypeEnum,
  mappingColors,
  regionEnum,
  statusEnum,
  ztoMaintenanceMerakiSopUrl,
  ztoMaintenanceMistSopUrl,
} from '../const';
import type {
  PageType,
  ZTOMaintenanceRequestType,
  ZTOMaintenanceStatus,
  ZTOMaintenanceTableItem,
} from '../data';
import { cancelZTOMaintenance, getMerakiOrgID, queryZTOMaintenanceRecord } from '../service';
import UpdateZTOMaintenanceModal from './updateZTOMaintenanceModal';
import ZTOMaintenanceFrom from './ztoMaintenanceForm';
const { Search } = Input;

const ZTOMaintenance: React.FC<Record<string, never>> = () => {
  const actionRef = useRef<ActionType>();
  const [tableData, setTableData] = useState<ZTOMaintenanceTableItem[]>([]);
  const [workflowModalVisible, handleWorkflowModalVisible] = useState<boolean>(false);
  const onModalCancel = useCallback(() => handleWorkflowModalVisible(false), []);
  const [workflowID, setWorkflowID] = useState<number | null>(null);
  const [searchNetworkName, setSearchNetworkName] = useState<string>('');
  const [rendered, setRendered] = useState<boolean>(false);
  const [updateMaintenanceModalVisible, handleUpdateMaintenanceModalVisible] =
    useState<boolean>(false);
  const [updateFormItems, setUpdateFormItems] = useState<ZTOMaintenanceRequestType>(
    {} as ZTOMaintenanceRequestType,
  );
  const [networkNameOptions, setNetworkNameOptions] = useState<Record<string, any>>({});
  const preference = useSelector(PreferenceSelector);
  const dispatch = useDispatch();
  const currentPage: PageType = 'ZTO_maintenance';
  const [merakiUrl, setMerakiUrl] = useState<string>('');
  const [orgName, setOrgName] = useState<string>('');
  const [form] = Form.useForm();

  useEffect(() => {
    setRendered(true);
    getMerakiOrgID().then((res) => {
      const url = `/lighthouse_flow/api/v1/zto/proxy/organizations/${res[0].id}`;
      setOrgName(res[0].name);
      setMerakiUrl(url);
    });
  }, []);
  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { ztoMaintenancePageSize: pageSize },
      });
    },
    [dispatch],
  );
  const statusItem = (
    status: ZTOMaintenanceStatus,
    workflow: number,
    statusName: string,
    no_site_id_list?: string,
  ) => (
    <div style={{ marginBottom: 5 }}>
      <Tag color={mappingColors[`${status}`]}>{statusName}</Tag>
      {status !== 'Canceled' && status !== 'Scheduling' && (
        <EyeOutlined
          style={{ marginLeft: 5 }}
          onClick={async () => {
            setWorkflowID(workflow);
            handleWorkflowModalVisible(true);
          }}
        />
      )}
      {no_site_id_list && <WarningOutlined style={{ marginLeft: 5, color: '#cf1322' }} />}
    </div>
  );
  const multipleTooltip = (title: string) => (
    <>
      <Tooltip title={title}>
        Multiple
        <ExclamationCircleOutlined />
      </Tooltip>
    </>
  );
  const ztoMaintenanceColumns: ProColumns<ZTOMaintenanceTableItem>[] = [
    {
      title: () => {
        return (
          <>
            <span style={{ marginLeft: 10 }}>Network Name</span>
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
      render: (text, record) => {
        const title = record.network_name.join(',');
        if (record.network_name.length > 1) {
          return multipleTooltip(title);
        } else {
          return text;
        }
      },
    },
    {
      title: 'region',
      dataIndex: 'region',
      hideInSearch: true,
      filterMultiple: false,
      filters: true,
      valueEnum: regionEnum,
      width: 100,
    },
    {
      title: 'Maintain Start',
      dataIndex: 'plan_start_at',
      valueType: 'dateTime',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: 'Maintain End',
      dataIndex: 'plan_end_at',
      valueType: 'dateTime',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: 'Device Type',
      dataIndex: 'device_type',
      hideInSearch: true,
      filterMultiple: false,
      filters: true,
      valueEnum: deviceTypeEnum,
      width: 150,
      render: (text, record) => {
        const title = record.device_name.join(',');
        if (record.device_name.length > 1) {
          return multipleTooltip(title);
        } else {
          return text;
        }
      },
    },
    {
      title: 'Status',
      dataIndex: 'status_union',
      hideInSearch: true,
      filterMultiple: false,
      filters: true,
      valueEnum: statusEnum,
      width: 230,
      render: (text, record) => {
        return (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ marginRight: 10 }}>
              {record.meraki_flow_status &&
                statusItem(
                  record.meraki_flow_status,
                  record.meraki_workflow,
                  `${record.meraki_flow_status} - Meraki`,
                )}
              {record.mist_flow_status &&
                statusItem(
                  record.mist_flow_status,
                  record.mist_workflow,
                  `${record.mist_flow_status} - Mist`,
                  record.no_site_id_list,
                )}
            </div>
            {(record.meraki_flow_status === 'Scheduling' ||
              record.mist_flow_status === 'Scheduling') && (
              <EditOutlined
                style={{ marginRight: 10 }}
                onClick={async () => {
                  handleUpdateMaintenanceModalVisible(true);
                  setUpdateFormItems({ ...record });
                }}
              />
            )}
            <Popconfirm
              title="Close Maintenance window now?"
              onConfirm={async () => {
                const data = {
                  id: record.id,
                  plan_end_at: new Date(),
                };
                await cancelZTOMaintenance(data);
                actionRef.current?.reload();
              }}
            >
              {(record.meraki_flow_status === 'In Progress' ||
                record.mist_flow_status === 'In Progress') && <CloseCircleOutlined />}
            </Popconfirm>
          </div>
        );
      },
    },
    {
      title: 'Requester',
      dataIndex: 'requester',
      hideInSearch: true,
      width: 90,
    },
    {
      title: 'Business Justification',
      dataIndex: 'business_justification',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: 'Create Time',
      dataIndex: 'created_at',
      valueType: 'dateTime',
      hideInSearch: true,
      sorter: true,
    },
  ];

  return (
    <PageContainer
      extra={[
        <div
          key="ZTO_maintenance"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}
        >
          <div>
            Go to
            <a href={ztoMaintenanceMerakiSopUrl}>
              {' SOP - How to Set Maintenance Mode for Meraki Devices by Automation'}
            </a>
          </div>
          <a href={ztoMaintenanceMistSopUrl}>{'SOP - How to Set Maintenance Mode for Mist APs'}</a>
        </div>,
      ]}
    >
      <ZTOMaintenanceFrom
        networkNameOptions={networkNameOptions}
        setNetworkNameOptions={setNetworkNameOptions}
        maintenanceActionRef={actionRef}
        merakiUrl={merakiUrl}
        orgName={orgName}
        showSubmitter={true}
        layout="inline"
        form={form}
      />
      <ProTable<ZTOMaintenanceTableItem>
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
          params.network_name = searchNetworkName;
          const result = await queryZTOMaintenanceRecord({
            ...params,
            sorter,
            ...filter,
          });
          setTableData(result.data);
          return { data: result.data, success: true, total: result.total };
        }}
        columns={ztoMaintenanceColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100'],
          pageSize: rendered ? undefined : preference.portProvisioningPageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.ztoMaintenancePageSize) {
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
      <UpdateZTOMaintenanceModal
        visible={updateMaintenanceModalVisible}
        handleVisible={handleUpdateMaintenanceModalVisible}
        updateFormItems={updateFormItems}
        setNetworkNameOptions={setNetworkNameOptions}
        merakiUrl={merakiUrl}
        networkNameOptions={networkNameOptions}
        maintenanceActionRef={actionRef}
        form={form}
      />
    </PageContainer>
  );
};

export default ZTOMaintenance;
