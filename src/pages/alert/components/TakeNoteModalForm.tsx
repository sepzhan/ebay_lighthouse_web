import { editAnyNote, editNote, operateEvent, takeNote } from '@/pages/alert/service';
import { Perm } from '@/utils/const';
import { PermissionSelector } from '@/utils/selectors';
import {
  ModalForm,
  ProFormCheckbox,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import type { ActionType } from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { message, notification } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'umi';
import type { NoteActionType, NoteItem } from '../data';

declare type TakeNoteModalFormProps = {
  visible: boolean;
  handleVisible: any;
  eventIDList: number[];
  tab: string;
  noteDetail?: NoteItem;
  actionRef: MutableRefObject<ActionType | undefined>;
  noteAction?: NoteActionType;
  rootCauseRequired?: boolean;
};

const handleOperateEvent = async (id: number, operationStatus: string) => {
  const hide = message.loading('in progress...');
  try {
    await operateEvent(id, { operation_status: operationStatus });
    hide();
    message.success('success');
    return true;
  } catch (error) {
    message.error('operation failed, please try it later');
    return false;
  }
};

const TakeNoteModalForm: React.FC<TakeNoteModalFormProps> = ({
  visible,
  handleVisible,
  actionRef,
  eventIDList,
  noteDetail,
  noteAction,
  rootCauseRequired,
}) => {
  const formRef = useRef<FormInstance>();
  const permissions = useSelector(PermissionSelector);
  const editNoteCall = useCallback(async () => {
    if (permissions.includes(Perm.UPDATE_ANY_NOTE)) {
      await editAnyNote(noteDetail?.event, noteDetail?.id, noteDetail);
    } else {
      await editNote(noteDetail?.event, noteDetail?.id, noteDetail);
    }
    actionRef.current?.reload();
  }, [noteDetail]);
  const rootCauseOptions = {
    Incident: { text: 'Incident' },
    maintain: { text: 'Forgot to set maintain' },
  };
  const [rootCauseCheck, setRootCauseCheck] = useState<boolean>(false);
  const [maintain, setMaintain] = useState<boolean>(false);
  useEffect(() => {
    const rootCause = noteDetail?.is_root_cause ? noteDetail.is_root_cause : false;
    const maintainType = noteDetail?.root_cause_type ? noteDetail.root_cause_type : false;
    setMaintain(maintainType === 'Forgot to set maintain');
    setRootCauseCheck(rootCause);
  }, [visible]);
  return (
    <ModalForm
      formRef={formRef}
      title="Take Note"
      width="400px"
      visible={visible}
      initialValues={{
        content: noteDetail?.content,
        is_root_cause: noteDetail?.is_root_cause ? ['Mark this note as Root Cause'] : [],
        root_cause_type: noteDetail?.root_cause_type,
        cr_number: noteDetail?.cr_number,
        cr_coordinator: noteDetail?.cr_coordinator,
      }}
      onVisibleChange={(v) => {
        if (!v) {
          message.destroy();
        }
        handleVisible(v);
        formRef.current?.resetFields();
      }}
      onFinish={async (formData) => {
        if (formData.root_cause_type === 'maintain') {
          formData.root_cause_type = 'Forgot to set maintain';
        }
        const { content, is_root_cause, cr_number, cr_coordinator, root_cause_type } = formData;
        const rc = !!(is_root_cause && is_root_cause.length > 0);
        formData.is_root_cause = rc;
        formData.event_ids = eventIDList;
        if (noteAction === 'edit') {
          noteDetail.content = content;
          noteDetail.is_root_cause = rc;
          noteDetail.cr_number = cr_number;
          noteDetail.cr_coordinator = cr_coordinator;
          noteDetail.root_cause_type = root_cause_type;
          await editNoteCall();
          handleVisible(false);
        } else if (noteAction === 'resolved') {
          try {
            await takeNote(formData);
            const success = await handleOperateEvent(eventIDList[0], 'resolved');
            if (success && actionRef.current) {
              actionRef.current.reload();
            }
            handleVisible(false);
            message.destroy();
          } catch (e) {
            if (e.info.non_field_errors) {
              notification.error({
                message: e.info.non_field_errors[0],
              });
            }
          }
        } else {
          try {
            await takeNote(formData);
            handleVisible(false);
          } catch (e) {
            if (e.info.non_field_errors) {
              notification.error({
                message: e.info.non_field_errors[0],
              });
            }
          }
        }
        actionRef.current?.reload();
      }}
    >
      <ProFormTextArea rules={[{ required: true }]} width="md" name="content" label="Note" />
      <ProFormCheckbox.Group
        name="is_root_cause"
        layout="vertical"
        options={['Mark this note as Root Cause']}
        rules={[{ required: rootCauseRequired, message: 'Must mark root cause before resolving' }]}
        fieldProps={{
          onChange: (value) => {
            setRootCauseCheck(value.length > 0);
            setMaintain(false);
            formRef.current?.setFieldsValue({ root_cause_type: '' });
          },
        }}
      />
      {rootCauseCheck ? (
        <ProFormSelect
          name="root_cause_type"
          width="sm"
          valueEnum={rootCauseOptions}
          rules={[{ required: true, message: 'You must select a type of root cause' }]}
          fieldProps={{
            onChange: (value) => {
              setMaintain(value === 'maintain');
              formRef.current?.setFieldsValue({
                cr_number: null,
                cr_coordinator: null,
              });
            },
          }}
        />
      ) : (
        ''
      )}
      {rootCauseCheck && maintain ? (
        <div>
          <ProFormText
            name="cr_number"
            label="Change Request"
            width="sm"
            rules={[{ required: true }]}
            fieldProps={{
              onChange: ({ target: { value } }) => {
                formRef.current?.setFieldsValue({
                  cr_number: value,
                  cr_coordinator: '',
                });
              },
            }}
          />
          <ProFormText
            name="cr_coordinator"
            label="Change Coordinator (NT Account)"
            width="sm"
            rules={[{ required: true }]}
            fieldProps={{
              onChange: async ({ target: { value } }) => {
                formRef.current?.setFieldsValue({ cr_coordinator: value });
              },
            }}
          />
        </div>
      ) : (
        ''
      )}
    </ModalForm>
  );
};

export default TakeNoteModalForm;
