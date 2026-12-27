import { ModalForm, ProFormTextArea } from '@ant-design/pro-form';
import type { ActionType } from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useRef } from 'react';
import type { SwitchProvisioningQueryItem, SwitchProvisioningRequestItem } from '../data';
import { submitRequest } from '../service';

declare type ConfirmRequestProps = {
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  switchProvisioningRequestData: SwitchProvisioningQueryItem[];
  actionRef: MutableRefObject<ActionType | undefined>;
};

const ConfirmRequestModal: React.FC<ConfirmRequestProps> = ({
  visible,
  handleVisible,
  switchProvisioningRequestData,
  actionRef,
}) => {
  const formRef = useRef<FormInstance>();
  const handleRequestData = () => {
    const data = [...switchProvisioningRequestData];
    const result: SwitchProvisioningRequestItem[] = [];
    data.forEach((item) => {
      const obj: any = {};
      obj.device_name = item.device_name.name;
      const deviceDetail = item.device_name.options.filter(
        (name) => name.value === item.device_name.name,
      )[0];
      obj.device_type = deviceDetail.device_type;
      obj.device_model = deviceDetail.device_model;
      obj.interface_name = item.interface_name.name;
      obj.description = item.remove_description
        ? 'remove_description'
        : item.description === ''
        ? '-'
        : item.description;
      obj.mode = item.trunk ? 'trunk' : item.vlan_id ? 'access' : '-';
      obj.vlan_id = item.vlan_id ? item.vlan_id : '-';
      obj.admin_status = item.admin_status === undefined ? '-' : item.admin_status;
      obj.voice_vlan = item.voice_vlan ? 'remove_voice_vlan' : '-';
      obj.dot1x = item.dot1x === undefined ? '-' : item.dot1x;
      result.push(obj);
    });
    return result;
  };

  return (
    <ModalForm
      formRef={formRef}
      title="Confirm Request"
      width="400px"
      visible={visible}
      submitter={{
        searchConfig: {
          submitText: 'Confirm and Submit',
        },
      }}
      onVisibleChange={(v) => {
        handleVisible(v);
        formRef.current?.resetFields();
      }}
      onFinish={async (values) => {
        const data = {
          ...values,
        };
        data.provisioning_info_list = handleRequestData();
        try {
          await submitRequest(data);
          actionRef.current?.reload();
        } catch (e) {}
        handleVisible(false);
      }}
    >
      <ProFormTextArea
        width="md"
        name="business_justification"
        label="You’re almost there! Please provide the business justification for provisioning the port(s)."
        rules={[
          {
            required: true,
            message: 'Please enter the business justification, with a maximum of 64 characters.',
            max: 64,
          },
        ]}
      />
    </ModalForm>
  );
};

export default ConfirmRequestModal;
