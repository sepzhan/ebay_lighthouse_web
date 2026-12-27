import { linkTicket } from '@/pages/alert/service';
import ProForm, { ModalForm, ProFormText } from '@ant-design/pro-form';
import type { ActionType } from '@ant-design/pro-table';
import { FormInstance } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useEffect, useRef } from 'react';

declare type LinkTicketModalFormProps = {
  visible: boolean;
  handleVisible: any;
  eventID: number[] | [];
  actionRef: MutableRefObject<ActionType | undefined>;
};

const LinkTicketModalForm: React.FC<LinkTicketModalFormProps> = ({
  visible,
  handleVisible,
  actionRef,
  eventID,
}) => {
  const formRef = useRef<FormInstance>();

  useEffect(() => {
    formRef.current?.setFieldsValue({ incident_ticket_no: '' });
  }, [visible]);
  return (
    <ModalForm
      formRef={formRef}
      title="Link Ticket"
      width="400px"
      visible={visible}
      onVisibleChange={handleVisible}
      onFinish={async (formData) => {
        const { incident_ticket_no } = formData;
        if (eventID.length > 0) {
          await Promise.all(eventID.map((id) => linkTicket(id, incident_ticket_no)));
          actionRef.current?.reload();
          handleVisible(false);
        }
      }}
    >
      <ProForm.Group>
        <ProFormText
          width="md"
          disabled
          name="id"
          label="Event ID"
          fieldProps={{ value: eventID.join(',') }}
        />
        <ProFormText
          rules={[{ required: true }]}
          width="md"
          name="incident_ticket_no"
          label="INC No."
        />
      </ProForm.Group>
    </ModalForm>
  );
};

export default LinkTicketModalForm;
