import LBCertRenewalDetailModal from '@/pages/automation-center/lb-cert-renewal/LBCertRenewalDetailModal';
import { fieldValueEnum } from '@/pages/inventory/const';
import styles from '@/pages/inventory/module/index.less';
import { getPortProvisioningSwitch, queryInterface } from '@/pages/inventory/service';
import { Perm } from '@/utils/const';
import { EnvConfigSelector, PreferenceSelector, UserSelector } from '@/utils/selectors';
import { callWithDebounce } from '@/utils/utils';
import { history, useDispatch } from '@@/exports';
import {
  CopyOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Badge, Button, Checkbox, Form, Input, message, Select, Space, Spin, Tag } from 'antd';
import moment from 'moment';
import { parse } from 'querystring';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'umi';
import {
  defaultData,
  mappingColors,
  mappingStatus,
  portProvisioningReportUrl,
  switchPortGuideUrl,
  workflowStatusEnum,
} from '../const';
import type {
  PageType,
  RequestDetailType,
  SwitchProvisioningQueryItem,
  SwitchProvisioningTableItem,
} from '../data';
import { queryPortProvisioningRecord } from '../service';
import {
  deepClone,
  getWorkFlowStatusEnum,
  sumRepeatPort,
  updateRequestDetail,
  updateValidateData,
} from '../utils';
import ConfirmRequestModal from './confirmRequestModal';
import RequestDetailModal from './requestDetailModal';
const { Option } = Select;
const { Search } = Input;

const InterfaceConfigTable: React.FC<Record<string, never>> = () => {
  const actionRef = useRef<ActionType>();
  const user = useSelector(UserSelector);
  const { snowUrl } = useSelector(EnvConfigSelector);
  const [switchProvisioningRequestData, setSwitchProvisioningRequestData] =
    useState<SwitchProvisioningQueryItem[]>(defaultData);
  const [tableData, setTableData] = useState<SwitchProvisioningTableItem[]>([]);
  const [workflowModalVisible, handleWorkflowModalVisible] = useState<boolean>(false);
  const [confirmRequestModalVisible, handleConfirmRequestModalVisible] = useState<boolean>(false);
  const [showSummary, setSummaryShow] = useState<boolean>(false);
  const [requestDetail, setRequestDetail] = useState<RequestDetailType>({});
  const onModalCancel = useCallback(() => handleWorkflowModalVisible(false), []);
  const [workflowID, setWorkflowID] = useState<number | null>(null);
  const [searchRequesterValue, setSearchRequester] = useState<string>('');
  const [searchCrNumberValue, setSearchCRnumber] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [filterData, setFilterData] = useState<{ workflow__id: number }>({});
  const [rendered, setRendered] = useState<boolean>(false);
  const preference = useSelector(PreferenceSelector);
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  const currentPage: PageType = 'port_provisioning';
  const backColor = preference?.theme === 'light' ? 'white' : 'black';

  useEffect(() => {
    setRendered(true);
    const queryFromHistory = parse(history.location.search);
    if (queryFromHistory && queryFromHistory['?filters']) {
      const filter = JSON.parse(queryFromHistory['?filters'] as string);
      queryPortProvisioningRecord({ workflow__id: filter.flow_id }).then((res) => {
        const detail = updateRequestDetail(res.data[0], user);
        setRequestDetail(detail);
        setSummaryShow(queryFromHistory.detailModalVisible);
      });
      setFilterData({ workflow__id: filter.flow_id });
    }
  }, []);

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { portProvisioningColumnMap: pageSize },
      });
    },
    [dispatch],
  );

  const configFlowColumns: ProColumns<SwitchProvisioningTableItem>[] = [
    {
      title: 'Create Time',
      dataIndex: 'created_at',
      sorter: true,
      hideInSearch: true,
      render: (text, record) => moment(record.created_at).format('YYYY-MM-DD HH:mm:ss'),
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
      title: 'Request Summary',
      hideInSearch: true,
      render: (_, record) => {
        return (
          <a
            onClick={() => {
              setSummaryShow(true);
              setRequestDetail(updateRequestDetail(record, user));
            }}
          >
            view
          </a>
        );
      },
    },
    {
      title: 'Workflow Status',
      dataIndex: 'workflow__status',
      hideInSearch: true,
      filterMultiple: false,
      filters: true,
      valueEnum: workflowStatusEnum,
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
              <Tag color={mappingColors[`${status}`]}>{mappingStatus[`${status}`]}</Tag>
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
                setSearchCRnumber(e);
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

  const removeItem = (index: number) => {
    if (switchProvisioningRequestData.length === 1) {
      message.warning("can't remove the only one");
    } else {
      const data = deepClone(switchProvisioningRequestData);
      data.splice(index, 1);
      setSwitchProvisioningRequestData(data);
    }
  };
  const copyItem = (index: number) => {
    const data = deepClone(switchProvisioningRequestData);
    if (data.length > 19) {
      message.warning('Only 20 can be added at most');
      return;
    }
    const item = data[index];
    data.splice(index, 0, item);
    setSwitchProvisioningRequestData(data);
  };
  const handleSubmit = () => {
    const data = deepClone(switchProvisioningRequestData);
    data.forEach((item: SwitchProvisioningQueryItem) => {
      item.device_name.display = item.device_name.name === '' ? 'block' : 'none';
      item.interface_name.display = item.interface_name.name === '' ? 'block' : 'none';
    });
    const hasDeviceEmpty =
      data.filter((item: SwitchProvisioningQueryItem) => item.device_name.display === 'block')
        .length > 0;
    const hasInterfaceEmpty =
      data.filter((item: SwitchProvisioningQueryItem) => item.interface_name.display === 'block')
        .length > 0;
    if (hasDeviceEmpty || hasInterfaceEmpty) {
      setSwitchProvisioningRequestData(data);
      return;
    }
    const repeatedPort = sumRepeatPort(data);
    if (repeatedPort) {
      message.warning('You cannot select the same port repeatedly.');
      return;
    }
    const validateData = updateValidateData(data);
    setSwitchProvisioningRequestData(validateData);
    const canConfirm =
      validateData.filter((item: SwitchProvisioningQueryItem) => item.validateMessage !== '')
        .length === 0;

    handleConfirmRequestModalVisible(canConfirm);
  };
  const getPortOptions = async (data: SwitchProvisioningQueryItem) => {
    setLoading(true);
    try {
      const res = await queryInterface({
        pageSize: 1000,
        device_name: data.device_name.name,
      });
      setLoading(false);
      return res.data.map((r) => ({
        label: r.name,
        value: r.name,
      }));
    } catch (e) {}
  };

  return (
    <PageContainer
      extra={[
        <div key="mac_address">
          <div>
            Go to
            <a href={switchPortGuideUrl}>{' User Guide'}</a>
            {' or'}
            <a href={portProvisioningReportUrl}>{' Report'}</a>
            {' Website Issue'}
          </div>
        </div>,
      ]}
    >
      <Spin spinning={loading}>
        <Form
          form={form}
          name="switch_port_provisioning_form"
          style={{ backgroundColor: backColor, padding: 20 }}
          layout="vertical"
          onFinish={() => handleSubmit()}
        >
          {switchProvisioningRequestData.map((item, index) => (
            <>
              <Space
                key={item.id}
                style={{ display: 'flex', alignItems: 'center' }}
                size="small"
                align="baseline"
              >
                <Form.Item style={{ marginBottom: 0, display: 'block' }}>
                  <div>
                    <span style={{ color: 'red' }}>*</span>Device
                  </div>
                  <Select
                    labelInValue
                    showSearch
                    loading={item.device_name.loading}
                    optionLabelProp="label"
                    style={{ width: 220, marginTop: 8 }}
                    value={item.device_name.name}
                    onSearch={async (value) => {
                      setLoading(true);
                      const res = await getPortProvisioningSwitch(value);
                      setLoading(false);
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].device_name.options = res;
                      setSwitchProvisioningRequestData(data);
                    }}
                    onChange={async (e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      const deviceType = item.device_name.options.filter(
                        (d) => d.value === e.value,
                      )[0].device_type;
                      const isRouter =
                        deviceType === 'Cisco IOS XR' ||
                        deviceType === 'Juniper Router' ||
                        deviceType === 'Cisco Router';
                      data[index].isRouter = isRouter;
                      if (isRouter) {
                        data[index].vlan_id = null;
                        data[index].trunk = false;
                        data[index].admin_status = undefined;
                        data[index].dot1x = undefined;
                      }
                      data[index].device_name.name = e.value;
                      if (item.interface_name.name === '') {
                        data[index].device_name.display = 'none';
                      } else {
                        const options = await getPortOptions(data[index]);
                        data[index].interface_name.options = options;
                        const valueInOptions =
                          options.filter((o) => o.value === item.interface_name.name).length > 0;
                        if (!valueInOptions) {
                          data[index].interface_name.name = '';
                        }
                      }
                      setSwitchProvisioningRequestData(data);
                    }}
                  >
                    {item.device_name.options?.map(({ label, value, status, serial_number }) => (
                      <Option key={serial_number} value={value} label={label}>
                        <div className={styles.deviceEnumOptionLabel}>
                          <Badge status={fieldValueEnum.status[status].status} />
                          <span>{label}</span>
                          <code>{serial_number}</code>
                        </div>
                      </Option>
                    ))}
                  </Select>
                  <div slot="label" style={{ color: 'red', display: item.device_name.display }}>
                    please enter switch
                  </div>
                </Form.Item>
                <Form.Item style={{ marginBottom: 0 }}>
                  <div>
                    <span style={{ color: 'red' }}>*</span>Port
                  </div>
                  <Select
                    showSearch
                    loading={item.interface_name.loading}
                    style={{ width: 200, marginTop: 8 }}
                    value={item.interface_name.name}
                    options={item.interface_name.options}
                    onChange={(e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].interface_name.name = e;
                      data[index].interface_name.display = 'none';
                      setSwitchProvisioningRequestData(data);
                    }}
                    onFocus={async () => {
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].interface_name.options = await getPortOptions(data[index]);
                      data[index].interface_name.loading = false;
                      setSwitchProvisioningRequestData(data);
                    }}
                  />
                  <div slot="label" style={{ color: 'red', display: item.interface_name.display }}>
                    please enter port
                  </div>
                </Form.Item>
                <Form.Item
                  label="Description"
                  tooltip={{
                    title: 'Leave it blank if no change',
                    icon: <ExclamationCircleOutlined />,
                  }}
                  style={{ marginBottom: 0 }}
                >
                  <Input
                    value={item.description}
                    disabled={item.remove_description}
                    onChange={(e) => {
                      const { value: inputValue } = e.target;
                      const regex = /^[a-zA-Z0-9_\-:\-.]*$/;
                      if (regex.test(inputValue)) {
                        const data = deepClone(switchProvisioningRequestData);
                        data[index].description = inputValue;
                        setSwitchProvisioningRequestData(data);
                      } else {
                        message.warning('Only numbers, a-z, A-Z, _, -, :, . are allowed');
                      }
                    }}
                  />
                </Form.Item>
                <Form.Item style={{ marginBottom: 18 }}>
                  <Checkbox
                    style={{ paddingTop: 45 }}
                    checked={item.remove_description}
                    onChange={(e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      if (e.target.checked) {
                        data[index].description = '';
                      }
                      data[index].remove_description = e.target.checked;
                      setSwitchProvisioningRequestData(data);
                    }}
                  >
                    <div>Remove Description</div>
                  </Checkbox>
                </Form.Item>
                <Form.Item
                  label="Vlan"
                  tooltip={{
                    title: 'Leave it blank if no change',
                    icon: <ExclamationCircleOutlined />,
                  }}
                  style={{ marginBottom: 0 }}
                >
                  <Input
                    style={{ width: 100 }}
                    disabled={item.trunk || item.isRouter}
                    type="number"
                    min="0"
                    value={item.vlan_id}
                    onChange={(e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].vlan_id = e.target.value;
                      setSwitchProvisioningRequestData(data);
                    }}
                  />
                </Form.Item>
                <Form.Item style={{ marginBottom: 18 }}>
                  <Checkbox
                    style={{ paddingTop: 45 }}
                    checked={item.trunk}
                    disabled={item.isRouter}
                    onChange={(e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].trunk = e.target.checked;
                      if (e.target.checked) data[index].vlan_id = null;
                      setSwitchProvisioningRequestData(data);
                    }}
                  >
                    Set to Trunk
                  </Checkbox>
                </Form.Item>
                <Form.Item
                  label="Admin Status"
                  style={{ marginBottom: 0 }}
                  tooltip={{
                    title: 'Leave it blank if no change',
                    icon: <ExclamationCircleOutlined />,
                  }}
                >
                  <Select
                    allowClear={true}
                    style={{ width: 100 }}
                    value={item.admin_status}
                    disabled={item.isRouter}
                    options={[
                      { label: 'up', value: 'up' },
                      { label: 'down', value: 'down' },
                    ]}
                    onChange={(e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].admin_status = e;
                      setSwitchProvisioningRequestData(data);
                    }}
                  />
                </Form.Item>
                <Form.Item style={{ marginBottom: 18 }}>
                  <Checkbox
                    style={{ paddingTop: 45 }}
                    checked={item.voice_vlan}
                    onChange={(e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].voice_vlan = e.target.checked;
                      setSwitchProvisioningRequestData(data);
                    }}
                  >
                    Remove Voice VLAN
                  </Checkbox>
                </Form.Item>
                <Form.Item
                  label="Dot1x"
                  style={{ marginBottom: 0 }}
                  tooltip={{
                    title: (
                      <div>
                        <div>Do Not use for SEC/Auth Center ports</div>
                        <div>Leave it blank if no change</div>
                      </div>
                    ),
                    icon: <ExclamationCircleOutlined />,
                  }}
                >
                  <Select
                    allowClear={true}
                    style={{ width: 100 }}
                    value={item.dot1x}
                    disabled={item.isRouter}
                    options={[
                      { label: 'add', value: 'add_dot1x' },
                      { label: 'remove', value: 'remove_dot1x' },
                    ]}
                    onChange={(e) => {
                      const data = deepClone(switchProvisioningRequestData);
                      data[index].dot1x = e;
                      setSwitchProvisioningRequestData(data);
                    }}
                  />
                </Form.Item>
                <DeleteOutlined style={{ paddingTop: 25 }} onClick={() => removeItem(index)} />
                <CopyOutlined style={{ paddingTop: 25 }} onClick={() => copyItem(index)} />
              </Space>
              <Form.Item style={{ marginBottom: 0, color: 'red' }}>
                <span>{item.validateMessage}</span>
              </Form.Item>
            </>
          ))}
          <Form.Item>
            {Perm.SUBMIT_PORT_PROVISIONING && (
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
            )}
            <Button
              style={{ marginLeft: 5 }}
              onClick={() => {
                setSwitchProvisioningRequestData(defaultData);
              }}
            >
              Reset
            </Button>
          </Form.Item>
        </Form>
      </Spin>
      <ProTable<SwitchProvisioningTableItem>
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
          if (searchCrNumberValue !== '') {
            params.page = 1;
          }
          if (filter.workflow__status?.length) {
            if (filter.workflow__status?.includes('waiting_for_approve')) {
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
          const result = await queryPortProvisioningRecord({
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
          pageSize: rendered ? undefined : preference.portProvisioningPageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.portProvisioningPageSize) {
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
      <ConfirmRequestModal
        visible={confirmRequestModalVisible}
        handleVisible={handleConfirmRequestModalVisible}
        switchProvisioningRequestData={switchProvisioningRequestData}
        actionRef={actionRef}
      />
      <RequestDetailModal
        visible={showSummary}
        handleVisible={setSummaryShow}
        requestDetail={requestDetail}
        actionRef={actionRef}
      />
    </PageContainer>
  );
};

export default InterfaceConfigTable;
