import Authorized from '@/components/Authorized';
import RequestButton from '@/components/Buttons/RequestButton';
import { deviceTypeValueEnum, editableDeviceTypes, fieldValueEnum } from '@/pages/inventory/const';
import { Perm } from '@/utils/const';
import type { showErrorType } from '@/utils/errorHandle';
import { showError } from '@/utils/errorHandle';
import { EditableFieldSelector, PermissionSelector } from '@/utils/selectors';
import { callWithDebounce, IPReg, waitTime } from '@/utils/utils';
import ProForm, {
  DrawerForm,
  ProFormDatePicker,
  ProFormDateTimePicker,
  ProFormDependency,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form';
import { useRequest } from '@umijs/hooks';
import type { FormInstance } from 'antd';
import { Button, Descriptions, message, notification, Popconfirm, Skeleton, Tabs } from 'antd';
import moment from 'moment';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'umi';
import MaintenanceCorrelationModal from '../components/MaintenanceCorrelationModal';
import type { DeviceDetail, DeviceListItem, PageType } from '../data';
import {
  autoRetrieveDevice,
  fetchDevice,
  getCRDatetime,
  getModelEnum,
  getNetworkCodeEnum,
  getTagEnum,
  queryDevice,
} from '../service';
import OperationHistory from './OperationHistory';

type DetailDrawerProps = {
  fields: string[];
  type: string;
  visible: boolean;
  handleVisible: any;
  deviceID?: number;
  onCreate: (data: any) => Promise<any>;
  onUpdate: (data: any) => Promise<any>;
  onDelete: () => Promise<any>;
};

const nullableFields = ['purchase_date', 'support_expire_date', 'support_start_date'];

const diffChange = (
  formData: DeviceListItem,
  currentRow: DeviceListItem,
): Partial<DeviceListItem> => {
  if (formData.cr_end_datetime) {
    // always transfer utc time to backend
    formData.cr_end_datetime = moment(formData.cr_end_datetime).utc().format();
  }
  const changedData: Partial<DeviceListItem> = {};
  Object.entries(formData).forEach(([key, value]) => {
    if (currentRow[key] !== value) {
      changedData[key] = value;
    }
  });
  if ('location__network_code' in changedData) {
    // @ts-ignore
    changedData.location = changedData.location__network_code;
    delete changedData.location__network_code;
  }
  if ('device_model__pid' in changedData) {
    // @ts-ignore
    changedData.device_model = changedData.device_model__pid;
    delete changedData.device_model__pid;
  }
  Object.entries(currentRow).forEach(([key, value]) => {
    if (nullableFields.includes(key) && value && !(key in formData)) {
      changedData[key] = null;
    }
  });
  return changedData;
};

// hard code validate together
const showPrettyError: showErrorType = (e, options) => {
  if (e.name === 'Http400' && e.info.error === 'valid_together_error') {
    e.info.detail.fields = e.info.detail.fields.filter((i) => i !== 'status');
  }
  showError(e, options);
};

const DetailDrawer: React.FC<DetailDrawerProps> = ({
  fields,
  type,
  visible,
  handleVisible,
  deviceID,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const formRef = useRef<FormInstance>();
  const [editable, setEditable] = useState<boolean>(false);
  const currentPage: PageType = 'device';
  const [autoRetrieving, setAutoRetrieving] = useState<boolean>(false);
  const [deviceData, setDeviceData] = useState<DeviceDetail>();
  const [loading, setLoading] = useState<boolean>(false);
  const [maintenanceCorrelationModalVisible, setMaintenanceCorrelationModalVisible] =
    useState<boolean>(false);
  const [maintainSynced, setMaintainSynced] = useState<boolean>(false);
  const [fetchingCRDatetime, setFetchingCRDatetime] = useState<boolean>(false);
  const [tagOptions, setTagOptions] = useState<any>([]);
  const {
    data: modelEnum,
    loading: modelEnumLoading,
    run: runGetModelEnum,
  } = useRequest(async (keyWords: string) => await getModelEnum('device', keyWords), {
    debounceInterval: 500,
    manual: true,
  });
  const {
    data: networkCodeEnum,
    loading: networkCodeEnumLoading,
    run: runGetNetworkCodeEnum,
  } = useRequest(getNetworkCodeEnum, {
    debounceInterval: 500,
    manual: true,
  });
  const permissions = useSelector(PermissionSelector);
  const editableFieldsMapping = useSelector(EditableFieldSelector);
  // can edit all fields when `deviceID` is undefined (create mode)
  // or `editable` is true (update mode) and has the permission
  const fieldsEditPermission = [
    Perm.UPDATE_DEVICE,
    Perm.UPDATE_DEVICE_PART,
    Perm.UPDATE_DEVICE_LIMIT,
  ].filter((i) => permissions.includes(i))[0];
  const editableFields: string[] | undefined = editableFieldsMapping[fieldsEditPermission];

  const canEdit = useCallback(
    (field) =>
      !deviceID || (editable && (editableFields?.length === 0 || editableFields?.includes(field))),
    [deviceID, permissions, editableFieldsMapping, editable],
  );

  const autoRetrieveAvailable =
    permissions.includes(Perm.AUTO_RETRIEVE_DEVICE) && ['loadbalancer', 'firewall'].includes(type);

  useEffect(() => {
    const func = async () => {
      if (deviceID) {
        setLoading(true);
        const data = await fetchDevice(deviceID);
        const tagsRes = await getTagEnum(undefined, currentPage);
        data['tagOptions'] = tagsRes;
        setTagOptions(tagsRes);
        setLoading(false);
        setDeviceData(data);
        formRef.current?.setFieldsValue(data);
      } else {
        setMaintainSynced(false);
        setDeviceData(undefined);
        formRef.current?.resetFields();
      }
    };
    func();
  }, [deviceID]);

  const editBtn = useMemo(
    () =>
      !['lwap', 'all', 'wlc'].includes(type) && (
        <Authorized
          key="edit"
          authority={[Perm.UPDATE_DEVICE, Perm.UPDATE_DEVICE_PART, Perm.UPDATE_DEVICE_LIMIT]}
        >
          <Button type="primary" disabled={autoRetrieving} onClick={() => setEditable(true)}>
            Edit
          </Button>
        </Authorized>
      ),
    [type, autoRetrieving],
  );

  const autoRetrieveBtn = useMemo(
    () => (
      <RequestButton
        key="auto-retrieve"
        type="primary"
        onClick={async () => {
          const status = formRef.current?.getFieldValue('status');
          if (status !== 'prod') {
            message.warn({
              style: {
                marginTop: 800,
                marginLeft: 1200,
              },
              content: "Can't auto retrieve. Device is not in production.",
            });
            return;
          }
          const name = formRef.current?.getFieldValue('name');
          const tagIds = formRef.current?.getFieldValue('tag_ids');
          const options = formRef.current?.getFieldValue('tagOptions');
          const tag =
            tagIds.length > 0 ? options.filter((o) => o.value === tagIds[0])[0].label : 'None';
          if (!name) {
            return;
          }
          setAutoRetrieving(true);
          try {
            const data =
              type === 'firewall'
                ? await autoRetrieveDevice('palo-alto', name, tag)
                : await autoRetrieveDevice('bigip', name);
            formRef.current?.setFieldsValue(data);
          } catch (e) {
            notification.error({
              message: 'Auto Retrieve Failed, Reason:',
              description: e.message,
              duration: null,
            });
            return;
          }
          notification.success({ message: 'Auto Retrieve Success' });
          formRef.current?.submit();
          setAutoRetrieving(false);
        }}
      >
        Auto Retrieve
      </RequestButton>
    ),
    [],
  );

  const deleteBtn = useMemo(
    () =>
      editableDeviceTypes.includes(type) && (
        <Authorized key="delete" authority={Perm.DELETE_DEVICE}>
          <Popconfirm
            title="Are you sure?"
            onConfirm={async () => {
              try {
                await onDelete();
                handleVisible(false);
              } catch (e) {
                showError(e);
                throw e;
              }
            }}
          >
            <Button danger type="primary" disabled={autoRetrieving}>
              Delete
            </Button>
          </Popconfirm>
        </Authorized>
      ),
    [autoRetrieving, onDelete, handleVisible],
  );

  return (
    <DrawerForm<DeviceListItem>
      title="Device"
      formRef={formRef}
      visible={visible}
      width="50%"
      drawerProps={{
        onClose: () => {
          handleVisible(false);
          setEditable(false);
          setMaintainSynced(false);
          if (deviceID) {
            formRef.current?.setFieldsValue(deviceData);
          } else {
            formRef.current?.resetFields();
          }
        },
      }}
      submitter={{
        searchConfig: { resetText: 'Cancel', submitText: 'Submit' },
        submitButtonProps: { disabled: autoRetrieving },
        render: (props, doms) => {
          const [cancelBtn, submitBtn] = doms;
          if (deviceID) {
            // when edit
            if (editable) {
              return [submitBtn, cancelBtn, deleteBtn];
            }
            // when edit and auto-retrieve is available
            if (autoRetrieveAvailable) {
              return [autoRetrieveBtn, editBtn, cancelBtn, deleteBtn];
            }
            return [editBtn, cancelBtn, deleteBtn];
          }
          // when create and auto-retrieve is available
          if (autoRetrieveAvailable) {
            return [autoRetrieveBtn, submitBtn, cancelBtn];
          }
          // when create
          return [submitBtn, cancelBtn];
        },
      }}
      onFinish={async (formData) => {
        if (deviceData) {
          // start submit
          const data = diffChange(formData, deviceData);
          if (Object.keys(data).length > 0) {
            // sync AP maintain
            if (
              data.status === 'maintain' &&
              deviceData.switch_connected_ap_num > 0 &&
              !maintainSynced
            ) {
              setMaintenanceCorrelationModalVisible(true);
              return;
            }
            try {
              await onUpdate(data);
              if (deviceID) fetchDevice(deviceID).then((d) => setDeviceData(d));
              setMaintainSynced(false);
              if (maintenanceCorrelationModalVisible) setMaintenanceCorrelationModalVisible(false);
            } catch (e) {
              showError(e, { formRef });
              return;
            }
            setEditable(false);
          }
        } else {
          try {
            await onCreate(formData);
          } catch (e) {
            showPrettyError(e, { formRef });
            return;
          }
          handleVisible(false);
        }
      }}
      validateTrigger={['onChange', 'onBlur']}
    >
      <Skeleton active loading={loading}>
        <ProForm.Group>
          <ProFormText
            name="name"
            label="Hostname"
            width="sm"
            disabled={!canEdit('name')}
            rules={[{ required: true, max: 64 }]}
          />
          <ProFormSelect
            name="location__network_code"
            label="Network Code"
            width="sm"
            showSearch
            disabled={!canEdit('location')}
            rules={[{ required: true }]}
            options={networkCodeEnum}
            fieldProps={{
              onSearch: runGetNetworkCodeEnum,
              loading: networkCodeEnumLoading,
            }}
          />
          <ProFormSelect
            valueEnum={deviceTypeValueEnum[type]}
            name="dev_class"
            label="Device Type"
            width="sm"
            disabled={!canEdit('dev_class')}
            rules={[{ required: true }]}
          />
          {fields.includes('mgmt_ip') && (
            <ProFormText
              name="mgmt_ip"
              label="Management IP"
              width="sm"
              disabled={!canEdit('mgmt_ip')}
              rules={[
                { required: true },
                {
                  validator: (_, value) => {
                    if (IPReg.test(value)) return Promise.resolve();
                    return Promise.reject(new Error('Please input a valid IP'));
                  },
                },
              ]}
            />
          )}
          <ProFormSelect
            valueEnum={fieldValueEnum.status}
            name="status"
            label="Status"
            width="sm"
            disabled={!canEdit('status')}
            rules={[{ required: true }]}
            fieldProps={{
              onSelect: (value: string) => {
                formRef.current?.setFieldsValue({
                  status: value,
                });
              },
            }}
          />
          {fields.includes('device_model__pid') && (
            <ProFormSelect
              name="device_model__pid"
              label="Model"
              width="sm"
              showSearch
              disabled={!canEdit('device_model')}
              options={modelEnum}
              fieldProps={{
                onSearch: runGetModelEnum,
                loading: modelEnumLoading,
              }}
              rules={[{ required: true }]}
            />
          )}
          <ProFormText
            name="serial_number"
            label="Serial Number"
            width="sm"
            disabled={!canEdit('serial_number')}
            rules={[
              { required: true, max: 32 },
              {
                validator: async (_, value) => {
                  if (!value) return Promise.resolve();
                  if (value === deviceData?.serial_number) return Promise.resolve();
                  const result = await callWithDebounce(
                    async () =>
                      await queryDevice({
                        serial_number: value,
                        status__in: 'prod, pre_prod, maintain',
                      }),
                    'validate_serial_number',
                    700,
                  );
                  if (!result) {
                    // if debounce return null
                    await waitTime(10000);
                    return Promise.resolve();
                  }
                  // prod/pre-prod/maintain devices cannot have duplicate serial number
                  const status = formRef.current?.getFieldValue('status');
                  if (result.total > 0 && ['prod', 'pre_prod', 'maintain'].includes(status))
                    return Promise.reject(new Error('the serial number already exists'));
                  return Promise.resolve();
                },
              },
            ]}
          />
          {fields.includes('firmware_version') && (
            <ProFormText
              name="firmware_version"
              label="Image Version"
              width="sm"
              disabled={!canEdit('firmware_version')}
              rules={[{ max: 64 }]}
            />
          )}
          {fields.includes('tags__id') && (
            <ProFormSelect
              name="tag_ids"
              options={tagOptions}
              mode="multiple"
              label="Tags"
              width="sm"
              disabled={!canEdit('tag_ids')}
            />
          )}
          {fields.includes('vendor') && (
            <ProFormText
              name="vendor"
              label="Vendor"
              width="sm"
              disabled={!canEdit('vendor')}
              rules={[{ max: 32 }]}
            />
          )}
          {fields.includes('mgmt_mac') && (
            <ProFormText
              name="mgmt_mac"
              label="MAC"
              width="sm"
              disabled={!canEdit('mgmt_mac')}
              rules={[{ max: 32 }]}
            />
          )}
          {fields.includes('controller_name') && (
            <ProFormText name="controller_name" label="Associated WLC" width="sm" disabled />
          )}
          {fields.includes('uplink_interface') && (
            <ProFormText name="uplink_interface" label="Connected Interface" width="sm" disabled />
          )}
          {fields.includes('uplink_hostname') && (
            <ProFormText name="uplink_hostname" label="Connected Device" width="sm" disabled />
          )}
          {fields.includes('ethernet_mac') && (
            <ProFormText
              name="ethernet_mac"
              label="Ethernet MAC"
              width="sm"
              disabled={!canEdit('ethernet_mac')}
            />
          )}
          {fields.includes('wifi_mac') && (
            <ProFormText
              name="wifi_mac"
              label="WiFi MAC"
              width="sm"
              disabled={!canEdit('wifi_mac')}
            />
          )}
          <ProFormDatePicker
            name="purchase_date"
            label="Purchase Date"
            width="md"
            disabled={!canEdit('purchase_date')}
          />
          <ProFormDatePicker
            name="support_start_date"
            label="Support Start Date"
            width="md"
            disabled={!canEdit('support_start_date')}
          />
          <ProFormDatePicker
            name="support_expire_date"
            label="Support Expire Date"
            width="md"
            disabled={!canEdit('support_expire_date')}
          />
          <ProFormDependency name={['status']}>
            {({ status }) => {
              return (
                // @ts-ignore
                <ProFormText
                  name="cr_number"
                  label="CR No."
                  width="md"
                  disabled={!canEdit('cr_number') || status !== 'maintain'}
                  rules={[{ required: status === 'maintain', max: 64 }]}
                />
              );
            }}
          </ProFormDependency>
          <ProFormDependency name={['status', 'cr_number']}>
            {({ status, cr_number }) => {
              if (
                cr_number &&
                cr_number.length === 15 &&
                !formRef.current?.getFieldValue('cr_end_datetime')
              ) {
                setFetchingCRDatetime(true);
                getCRDatetime(cr_number)
                  .then((data) => {
                    formRef.current?.setFieldsValue({
                      cr_end_datetime: moment(data.cr_end_datetime),
                    });
                    setFetchingCRDatetime(false);
                  })
                  .catch((e) => {
                    setFetchingCRDatetime(false);
                    console.warn(e.name);
                  });
              }
              const extra = fetchingCRDatetime
                ? { validateStatus: 'validating', hasFeedback: true }
                : {};
              return (
                // @ts-ignore
                <ProFormDateTimePicker
                  name="cr_end_datetime"
                  label="Scheduled CR End Time"
                  width="md"
                  disabled={!canEdit('cr_end_datetime') || status !== 'maintain'}
                  rules={[
                    { required: status === 'maintain' },
                    {
                      validator: (_, value) => {
                        if (!value) return Promise.resolve();
                        if (value < moment())
                          return Promise.reject(
                            new Error('CR End Time must be later than current time'),
                          );
                        return Promise.resolve();
                      },
                    },
                  ]}
                  {...extra}
                />
              );
            }}
          </ProFormDependency>
        </ProForm.Group>
        <Descriptions>
          {fields.includes('module_num') && deviceID && (
            <Descriptions.Item label="Module Count" labelStyle={{ alignItems: 'center' }}>
              {deviceData?.module_num ? (
                <Button
                  type="link"
                  target="_blank"
                  href={`/inventory/module?filters=${encodeURIComponent(
                    `{"device__id":[{"label":"${deviceData?.name}","value":${deviceID}}]}`,
                  )}`}
                >
                  {deviceData?.module_num}
                </Button>
              ) : (
                0
              )}
            </Descriptions.Item>
          )}
          {fields.includes('interface_num') && deviceID && (
            <Descriptions.Item label="Interface Count" labelStyle={{ alignItems: 'center' }}>
              {deviceData?.interface_num ? (
                <Button
                  type="link"
                  target="_blank"
                  href={`/inventory/interface?filters=${encodeURIComponent(
                    `{"device_name":"${deviceData?.name}"}`,
                  )}`}
                >
                  {deviceData?.interface_num}
                </Button>
              ) : (
                0
              )}
            </Descriptions.Item>
          )}
          {fields.includes('wlc_connected_ap_num') && deviceID && (
            <Descriptions.Item label="AP Count" labelStyle={{ alignItems: 'center' }}>
              {deviceData?.wlc_connected_ap_num ? (
                <Button
                  type="link"
                  target="_blank"
                  href={`/inventory/device/wifi/lwap?filters=${encodeURIComponent(
                    `{"controller_name":"${deviceData?.name}"}`,
                  )}`}
                >
                  {deviceData?.wlc_connected_ap_num}
                </Button>
              ) : (
                0
              )}
            </Descriptions.Item>
          )}
          {fields.includes('switch_connected_ap_num') && deviceID && (
            <Descriptions.Item label="Connected LWAP" labelStyle={{ alignItems: 'center' }}>
              {deviceData?.switch_connected_ap_num && deviceData?.switch_connected_ap_num > 0 ? (
                <Button
                  type="link"
                  target="_blank"
                  href={`/inventory/device/wifi/lwap?filters=${encodeURIComponent(
                    `{"uplink_hostname":"${deviceData?.name}","status":"prod"}`,
                  )}`}
                >
                  {' '}
                  {deviceData?.switch_connected_ap_num}{' '}
                </Button>
              ) : (
                0
              )}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Skeleton>
      {deviceData?.switch_connected_ap_num && formRef.current?.getFieldValue('cr_end_datetime') ? (
        <MaintenanceCorrelationModal
          visible={maintenanceCorrelationModalVisible}
          handleVisible={setMaintenanceCorrelationModalVisible}
          // @ts-ignore
          deviceName={deviceData.name}
          cr_number={formRef.current?.getFieldValue('cr_number')}
          cr_end_datetime={formRef.current?.getFieldValue('cr_end_datetime')}
          onFinished={() => {
            setMaintainSynced(true);
            formRef.current?.submit();
          }}
        />
      ) : (
        ''
      )}
      {deviceID && (
        <Tabs defaultActiveKey="opHistory">
          <Tabs.TabPane tab="Operation History" key="opHistory">
            <OperationHistory deviceID={deviceID} />
          </Tabs.TabPane>
        </Tabs>
      )}
    </DrawerForm>
  );
};

export default DetailDrawer;
