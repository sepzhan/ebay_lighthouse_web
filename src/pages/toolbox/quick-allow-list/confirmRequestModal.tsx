import { showError } from '@/utils/errorHandle';
import { UserSelector } from '@/utils/selectors';
import { ModalForm, ProFormText, ProFormTextArea } from '@ant-design/pro-form';
import type { ActionType } from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import React, { MutableRefObject, useMemo, useRef } from 'react';
import { useSelector } from 'umi';
import type { QuickAllowListItem } from '../data';
import { addAllowList, removeAllowList } from '../service';

declare type ConfirmRequestProps = {
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  conFirmRequestData: QuickAllowListItem[];
  allowListName: string | undefined;
  actionRef: MutableRefObject<ActionType | undefined>;
  clearSelectedRows: () => void;
};

const ConfirmRequestModal: React.FC<ConfirmRequestProps> = ({
  visible,
  handleVisible,
  actionRef,
  conFirmRequestData,
  allowListName,
  clearSelectedRows,
}) => {
  const formRef = useRef<FormInstance>();
  const user = useSelector(UserSelector);
  const formItemLayout = {
    labelCol: { span: 8 },
    wrapperCol: { span: 16 },
  };

  const defaultData = useMemo(
    () => ({
      allowList_name: allowListName ? allowListName : null,
      mac_address:
        conFirmRequestData.length > 0
          ? conFirmRequestData.map((item: QuickAllowListItem) => item.mac_address).join('\n')
          : null,
      request_type:
        conFirmRequestData.length > 0 ? `allowList ${conFirmRequestData[0].action}` : null,
    }),
    [conFirmRequestData],
  );

  return (
    <ModalForm
      formRef={formRef}
      title="Confirm Request"
      layout="horizontal"
      width="600px"
      visible={visible}
      {...formItemLayout}
      onVisibleChange={(v) => {
        handleVisible(v);
        formRef.current?.resetFields();
      }}
      onFinish={async (values) => {
        const data = values;
        data.request_type = values.request_type.includes('add') ? 'add' : 'remove';
        data.mac_address = values.mac_address.split('\n');
        data.user_email = `${user.Corpid}@ebay.com`;
        data.share_link = window.location.href;
        data.ticket_number = values.ticket_number ? values.ticket_number : '';
        try {
          if (data.request_type === 'add') {
            await addAllowList(data);
          } else {
            await removeAllowList(data);
          }
        } catch (e) {
          showError(e);
          throw e;
        }

        handleVisible(false);
        clearSelectedRows();
        actionRef.current?.reload();
      }}
    >
      <ProFormText
        width="sm"
        name="allowlist_name"
        label="AllowList Name"
        disabled
        initialValue={defaultData.allowList_name}
      />
      <ProFormTextArea
        width="sm"
        name="mac_address"
        label="MAC Address"
        fieldProps={{
          autoSize: { minRows: 1 },
        }}
        disabled
        initialValue={defaultData.mac_address}
      />
      <ProFormText
        width="sm"
        name="request_type"
        label="Request Type"
        disabled
        initialValue={defaultData.request_type}
      />
      <ProFormText
        width="sm"
        name="team_email"
        label="Team Email"
        rules={[{ required: true, message: 'Please enter team email!' }]}
      />
      <ProFormText width="sm" name="ticket_number" label="Related Ticket" />
      <ProFormTextArea
        width="md"
        name="business_justification"
        label="Business Justification"
        rules={[{ required: true, message: 'Please enter business justification!' }]}
      />
    </ModalForm>
  );
};

export default ConfirmRequestModal;
