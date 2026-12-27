import ProForm, {
  ModalForm,
  ProFormDateTimePicker,
  ProFormDependency,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form';
import type { FormInstance } from 'antd';
import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react';
import { fieldValueEnum } from '../const';
import type { DeviceDetail, DeviceListItem } from '../data';
import { fetchDevice, queryDevice } from '../service';
import type { CorrelatedDevice } from './MaintenanceCorrelationModal';
import CorrelatedDeviceList from './MaintenanceCorrelationModal/CorrelatedDeviceList';

declare type BatchUpdateModalProps = {
  visible: boolean;
  handleVisible: any;
  batch: DeviceListItem[];
  onUpdate: (data: any) => Promise<any>;
};

const BatchUpdateModal: React.FC<BatchUpdateModalProps> = ({
  visible,
  handleVisible,
  onUpdate,
  batch,
}) => {
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
  const [apLoading, setApLoading] = useState<boolean>(false);
  const [start, setStart] = useState<boolean>(false);
  const [correlatedDevices, setCorrelatedDevices] = useState<CorrelatedDevice[]>([]);
  const [validatedCR, setValidatedCR] = useState<string | null>(null);
  const [apExists, setApExists] = useState<boolean>(false);
  const [maintenance, setMaintenance] = useState<boolean>(false);
  const [maintainSynced, setMaintainSynced] = useState<boolean>(false);

  const formRef = useRef<FormInstance>();

  useEffect(() => {
    if (visible && apExists) {
      setApLoading(true);
      queryDevice({
        uplink_hostname__in: batch.map((item) => item.name).join(','),
        pageSize: 1000,
        status__in: 'prod',
      }).then((resp) => {
        setCorrelatedDevices(
          resp.data.map((item: DeviceListItem) => ({ id: item.id, name: item.name })),
        );
        setApLoading(false);
      });
    }
  }, [visible, apExists, batch]);

  useEffect(() => {
    if (visible && maintenance) {
      Promise.all(batch.map((item) => fetchDevice(item.id))).then((devices: DeviceDetail[]) => {
        setApExists(
          devices.some((item) => item.switch_connected_ap_num && item.switch_connected_ap_num > 0),
        );
      });
    }
  }, [visible, maintenance, batch]);

  const reset = () => {
    formRef.current?.resetFields();
    if (confirmLoading) setConfirmLoading(false);
    if (start) setStart(false);
    if (validatedCR) setValidatedCR(null);
    if (apExists) setApExists(false);
    if (maintenance) setMaintenance(false);
    if (maintainSynced) setMaintainSynced(false);
  };

  return (
    <ModalForm
      title="Change Status"
      width="400px"
      formRef={formRef}
      style={{ zIndex: 1000 }}
      visible={visible}
      onVisibleChange={handleVisible}
      modalProps={{
        confirmLoading,
        onCancel: reset,
      }}
      onFinish={async (formData) => {
        if (apLoading) {
          return;
        }
        if (maintenance && apExists && !maintainSynced) {
          setConfirmLoading(true);
          setStart(true);
          return;
        }
        if (!confirmLoading) setConfirmLoading(true);
        if (formData.cr_end_datetime) {
          formData.cr_end_datetime = moment(formData.cr_end_datetime).utc().format();
        }
        await onUpdate(formData);
        if (maintenance && apExists) {
          handleVisible(true);
          return;
        }
        handleVisible(false);
        reset();
      }}
      validateTrigger={['onChange', 'onBlur']}
    >
      <ProForm.Group>
        <ProFormSelect
          valueEnum={fieldValueEnum.status}
          width="md"
          name="status"
          label="Status"
          fieldProps={{
            onSelect: (value: string) => {
              if (value === 'maintain') {
                setMaintenance(true);
              } else {
                setMaintenance(false);
              }
            },
          }}
        />
        <ProFormDependency name={['status']}>
          {({ status }) => {
            return (
              // @ts-ignore
              <ProFormText
                name="cr_number"
                label="CR No."
                width="md"
                disabled={status !== 'maintain'}
                rules={[{ required: status === 'maintain', max: 64 }]}
              />
            );
          }}
        </ProFormDependency>
        <ProFormDependency name={['status', 'cr_number']}>
          {({ status }) => {
            return (
              // @ts-ignore
              <ProFormDateTimePicker
                name="cr_end_datetime"
                label="Scheduled CR End Time"
                width="md"
                disabled={status !== 'maintain'}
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
              />
            );
          }}
        </ProFormDependency>
      </ProForm.Group>
      {maintenance && apExists && (
        <div>
          <p>
            Connected APs status will be updated to{' '}
            <span style={{ fontWeight: 'bold' }}>MAINTAIN</span>:
          </p>
          <CorrelatedDeviceList
            loading={apLoading}
            start={start}
            correlatedDevices={correlatedDevices}
            cr_number={formRef.current?.getFieldValue('cr_number')}
            cr_end_datetime={formRef.current?.getFieldValue('cr_end_datetime')}
            onFinished={() => {
              setMaintainSynced(true);
              formRef.current?.submit();
            }}
          />
        </div>
      )}
    </ModalForm>
  );
};

export default BatchUpdateModal;
