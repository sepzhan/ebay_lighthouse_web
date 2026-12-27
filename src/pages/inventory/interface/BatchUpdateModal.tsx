import React, { useRef, useState } from 'react';
import type { FormInstance } from 'antd';
import moment from 'moment';
import ProForm, {
  ProFormText,
  ProFormRadio,
  ModalForm,
  ProFormDependency,
  ProFormDateTimePicker,
} from '@ant-design/pro-form';

declare type BatchUpdateModalProps = {
  visible: boolean;
  handleVisible: any;
  onUpdate: (data: any) => Promise<any>;
};

const BatchUpdateModal: React.FC<BatchUpdateModalProps> = ({
  visible,
  handleVisible,
  onUpdate,
}) => {
  const [validatedCR, setValidatedCR] = useState<string | null>(null);
  const formRef = useRef<FormInstance>();

  const reset = () => {
    formRef.current?.resetFields();
    if (validatedCR) setValidatedCR(null);
  };

  return (
    <ModalForm
      title="Maintain"
      width="400px"
      formRef={formRef}
      style={{ zIndex: 1000 }}
      visible={visible}
      onVisibleChange={handleVisible}
      onFinish={async (formData) => {
        if (!formData.is_maintain) {
          formData.is_maintain = false;
        }
        if (formData.cr_end_datetime) {
          formData.cr_end_datetime = moment(formData.cr_end_datetime).utc().format();
        }
        await onUpdate(formData);
        handleVisible(false);
        reset();
      }}
      validateTrigger={['onChange', 'onBlur']}
    >
      <ProForm.Group>
        <ProFormRadio.Group
          width="md"
          name="is_maintain"
          label="Maintain"
          options={[
            { label: 'Yes', value: true },
            { label: 'No', value: false },
          ]}
          fieldProps={{
            onChange: ({ target: { value } }) => {
              if (value === false) formRef.current?.resetFields();
            },
            defaultValue: false,
          }}
        />
        <ProFormDependency name={['is_maintain']}>
          {({ is_maintain }) => {
            return (
              // @ts-ignore
              <ProFormText
                name="cr_number"
                label="CR No."
                width="md"
                disabled={!is_maintain}
                rules={[{ required: is_maintain, max: 64 }]}
              />
            );
          }}
        </ProFormDependency>
        <ProFormDependency name={['is_maintain', 'cr_number']}>
          {({ is_maintain }) => {
            return (
              // @ts-ignore
              <ProFormDateTimePicker
                name="cr_end_datetime"
                label="Scheduled CR End Time"
                width="md"
                disabled={!is_maintain}
                rules={[
                  { required: is_maintain },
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
    </ModalForm>
  );
};

export default BatchUpdateModal;
