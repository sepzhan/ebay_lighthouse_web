import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useRequest } from '@umijs/hooks';
import { useSelector } from 'umi';
import moment from 'moment';
import type { FormInstance } from 'antd';
import ProForm, {
  ProFormText,
  ProFormDatePicker,
  DrawerForm,
  ProFormSelect,
} from '@ant-design/pro-form';
import { Button, Skeleton } from 'antd';

import type { ModuleListItem } from '../data';
import { fieldValueEnum } from '../const';
import { getDeviceEnum, getModelEnum, fetchDevice, fetchModel } from '../service';
import { showError } from '@/utils/errorHandle';
import Authorized from '@/components/Authorized';
import { Perm } from '@/utils/const';
import { EditableFieldSelector, PermissionSelector } from '@/utils/selectors';

declare type DrawerFormProps = {
  visible: boolean;
  handleVisible: any;
  currentRow: ModuleListItem | undefined;
  onUpdate: (data: any) => Promise<any>;
};

const diffChange = (
  formData: ModuleListItem,
  currentRow: ModuleListItem,
): Partial<ModuleListItem> => {
  const changedData: Partial<ModuleListItem> = {};
  Object.entries(formData).forEach(([key, value]) => {
    if (currentRow[key] !== value) {
      changedData[key] = value;
    }
  });
  if ('device__name' in changedData) {
    // @ts-ignore
    changedData.device = changedData.device__name;
    delete changedData.device__name;
  }
  if ('model__pid' in changedData) {
    // @ts-ignore
    changedData.model = changedData.model__pid;
    delete changedData.model__pid;
  }
  return changedData;
};

const DetailDrawer: React.FC<DrawerFormProps> = ({
  visible,
  handleVisible,
  currentRow,
  onUpdate,
}) => {
  const formRef = useRef<FormInstance>();
  const [deviceInfoLoading, setDeviceInfoLoading] = useState<boolean>(false);
  const [modelInfoLoading, setModelInfoLoading] = useState<boolean>(false);
  const { data: modelEnum, loading: modelEnumLoading, run: runGetModelEnum } = useRequest(
    async (keyWords: string) => await getModelEnum('module', keyWords),
    {
      debounceInterval: 500,
      manual: true,
    },
  );
  const { data: deviceEnum, loading: deviceEnumLoading, run: runGetDeviceEnum } = useRequest(
    getDeviceEnum,
    {
      debounceInterval: 500,
      manual: true,
    },
  );

  const [editable, setEditable] = useState<boolean>(false);
  const permissions = useSelector(PermissionSelector);
  const editableFieldsMapping = useSelector(EditableFieldSelector);
  const fieldsEditPermission = [Perm.UPDATE_MODULE, Perm.UPDATE_MODULE_PART].filter((i) =>
    permissions.includes(i),
  )[0];

  const editableFields: string[] | undefined = editableFieldsMapping[fieldsEditPermission];
  // can edit when `currentRow` is undefined or `editable` is true
  const canEdit = useCallback(
    (field) =>
      !currentRow ||
      (editable && (editableFields?.length === 0 || editableFields?.includes(field))),
    [currentRow, editable, permissions, editableFieldsMapping],
  );

  useEffect(() => {
    if (currentRow) {
      formRef.current?.setFieldsValue(currentRow);
      setModelInfoLoading(true);
      setDeviceInfoLoading(true);
      fetchModel(currentRow.model).then((model) => {
        formRef.current?.setFieldsValue({
          model__eos: model.eos ? moment(model.eos) : undefined,
          model__eol: model.eol ? moment(model.eol) : undefined,
          model__eovs: model.eovs ? moment(model.eovs) : undefined,
          model__eosw: model.eosw ? moment(model.eosw) : undefined,
        });
        setModelInfoLoading(false);
      });
      fetchDevice(currentRow.device).then((device) => {
        formRef.current?.setFieldsValue({
          device__dev_class: device.dev_class,
          device__mgmt_ip: device.mgmt_ip,
          device__serial_number: device.serial_number,
          device__vendor: device.vendor,
          device__firmware_version: device.firmware_version,
          device__device_model__pid: device.device_model__pid,
        });
        setDeviceInfoLoading(false);
      });
    } else {
      formRef.current?.resetFields();
    }
  }, [currentRow]);

  return (
    <DrawerForm<ModuleListItem>
      title={currentRow?.serial_number}
      formRef={formRef}
      visible={visible}
      width="50%"
      onFinish={async (formData) => {
        if (currentRow) {
          const data = diffChange(formData, currentRow);
          if (Object.keys(data).length > 0) {
            try {
              await onUpdate(data);
            } catch (e) {
              showError(e, { formRef });
              return;
            }
            setEditable(false);
          }
          handleVisible(false);
        }
      }}
      drawerProps={{
        onClose: () => {
          handleVisible(false);
          setEditable(false);
          if (currentRow) {
            formRef.current?.setFieldsValue(currentRow);
          } else {
            formRef.current?.resetFields();
          }
        },
      }}
      submitter={{
        searchConfig: { resetText: 'Cancel', submitText: 'Submit' },
        render: (props, doms) => {
          const [cancelButton, submitButton] = doms;
          const editButton = (
            <Authorized key="edit" authority={[Perm.UPDATE_MODULE, Perm.UPDATE_MODULE_PART]}>
              <Button type="primary" onClick={() => setEditable(true)}>
                Edit
              </Button>
            </Authorized>
          );
          return [editable ? submitButton : editButton, cancelButton];
        },
      }}
    >
      <ProForm.Group key="module">
        <ProFormText
          name="name"
          label="Port"
          width="sm"
          disabled={!canEdit('name')}
          rules={[{ required: true, max: 128 }]}
        />
        <ProFormText
          name="serial_number"
          label="Module Serial Number"
          width="sm"
          disabled={!canEdit('serial_number')}
          rules={[{ required: true, max: 128 }]}
        />
        <ProFormSelect
          name="model__pid"
          label="Model/PID"
          width="sm"
          disabled={!canEdit('model')}
          showSearch
          options={modelEnum}
          fieldProps={{
            onSearch: runGetModelEnum,
            loading: modelEnumLoading,
            onSelect: (value: number) => {
              setModelInfoLoading(true);
              fetchModel(value).then((model) => {
                formRef.current?.setFieldsValue({
                  model__eos: model.eos ? moment(model.eos) : undefined,
                  model__eol: model.eol ? moment(model.eol) : undefined,
                  model__eovs: model.eovs ? moment(model.eovs) : undefined,
                  model__eosw: model.eosw ? moment(model.eosw) : undefined,
                });
                setModelInfoLoading(false);
              });
            },
          }}
        />
        <ProFormSelect
          name="status"
          label="Host Status"
          width="sm"
          disabled={!canEdit('status')}
          valueEnum={fieldValueEnum.status}
        />
        <ProFormSelect
          name="is_missing"
          label="Missing"
          width="sm"
          disabled
          options={[
            // @ts-ignore
            { label: 'Yes', value: true },
            // @ts-ignore
            { label: 'No', value: false },
          ]}
        />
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
      </ProForm.Group>
      <Skeleton active loading={deviceInfoLoading}>
        <ProForm.Group key="device" title="Associated Device Info:">
          <ProFormSelect
            name="device__name"
            label="Hostname"
            width="sm"
            disabled={!canEdit('device')}
            showSearch
            options={deviceEnum}
            fieldProps={{
              onSearch: runGetDeviceEnum,
              loading: deviceEnumLoading,
              onSelect: (value: number) => {
                setDeviceInfoLoading(true);
                fetchDevice(value).then((device) => {
                  formRef.current?.setFieldsValue({
                    device__dev_class: device.dev_class,
                    device__mgmt_ip: device.mgmt_ip,
                    device__serial_number: device.serial_number,
                    device__vendor: device.vendor,
                    device__firmware_version: device.firmware_version,
                    device__device_model__pid: device.device_model__pid,
                  });
                  setDeviceInfoLoading(false);
                });
              },
            }}
          />
          <ProFormText name="device__device_model__pid" label="Device Model" width="sm" disabled />
          <ProFormText name="device__dev_class" label="Device Type" width="sm" disabled />
          <ProFormText name="device__mgmt_ip" label="Management IP" width="sm" disabled />
          <ProFormText
            name="device__serial_number"
            label="Device Serial Number"
            width="sm"
            disabled
          />
          <ProFormText name="device__vendor" label="Device Vendor" width="sm" disabled />
          <ProFormText
            name="device__firmware_version"
            label="Device Image Version"
            width="sm"
            disabled
          />
        </ProForm.Group>
      </Skeleton>
      <Skeleton active loading={modelInfoLoading}>
        <ProForm.Group key="model" title="Associated Module Model Info:">
          <ProFormDatePicker name="model__eos" label="EOS" width="sm" disabled />
          <ProFormDatePicker name="model__eol" label="EOL" width="sm" disabled />
          <ProFormDatePicker name="model__eovs" label="EOVS" width="sm" disabled />
          <ProFormDatePicker name="model__eosw" label="EOSW" width="sm" disabled />
        </ProForm.Group>
      </Skeleton>
    </DrawerForm>
  );
};

export default DetailDrawer;
