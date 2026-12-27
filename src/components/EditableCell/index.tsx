import React, { useContext, useState, useEffect, useRef } from 'react';
import { Input, Form, Button } from 'antd';
import { EditFilled, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import type { FormInstance } from 'antd';
import RequestButton from '@/components/Buttons/RequestButton';
import styles from './index.less';

interface EditableCellProps<RecordType> {
  title: string;
  editable: boolean;
  dataIndex: number;
  record: RecordType;
  handleSave: (record: RecordType) => Promise<any>;
}

// @ts-ignore
const EditableContext = React.createContext<FormInstance>(null);

export const EditableRow: React.FC<{ index: number }> = ({ index, ...props }) => {
  const [form] = Form.useForm();
  return (
    <Form form={form} component={false}>
      <EditableContext.Provider value={form}>
        <tr {...props} />
      </EditableContext.Provider>
    </Form>
  );
};

export const EditableCell: React.FC<EditableCellProps<Record<string, any>>> = ({
  title,
  editable,
  children,
  dataIndex,
  record,
  handleSave,
  ...restProps
}) => {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<Input>(null);
  const form = useContext(EditableContext);
  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      // @ts-ignore
      const inputNode = inputRef.current?.resizableTextArea?.textArea;
      if (!inputNode) return;
      inputNode.scrollTop = inputNode.scrollHeight;
      inputNode.setSelectionRange(inputNode.value.length, inputNode.value.length);
    }
  }, [editing]);

  const toggleEdit = () => {
    setEditing(!editing);
    form.setFieldsValue({
      [dataIndex]: record[dataIndex],
    });
  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      await handleSave({ ...record, ...values });
      toggleEdit();
    } catch (errInfo) {
      // message.error('operation failed')
    }
  };

  let childNode = children;

  if (editable) {
    childNode = editing ? (
      <div style={{ position: 'relative' }} onBlur={() => setEditing(false)}>
        <Form.Item
          style={{ margin: 0 }}
          name={dataIndex}
          rules={[
            {
              required: true,
              message: `${title} is required.`,
            },
          ]}
        >
          <Input.TextArea style={{ width: 150, height: 125 }} ref={inputRef} />
        </Form.Item>
        <Form.Item className={styles.saveOptions}>
          <RequestButton
            icon={<CheckOutlined />}
            onClick={save}
            onMouseDown={(e) => e.preventDefault()}
          />
          <span style={{ padding: '0 2px' }} />
          <Button icon={<CloseOutlined />} />
        </Form.Item>
      </div>
    ) : (
      <div className={styles.editableCellValueWrap} onClick={toggleEdit}>
        {children}
        <EditFilled style={{ fontSize: 16 }} />
      </div>
    );
  }

  return <td {...restProps}>{childNode}</td>;
};
