import React, { useRef, useEffect } from 'react';
import { Button, Drawer, Popconfirm } from 'antd';
import type { FormInstance } from 'antd';
import { useSelector } from 'umi';
import ProTable from '@ant-design/pro-table';
import type { ProColumns, ActionType } from '@ant-design/pro-table';
import {
  ProFormList,
  ProFormGroup,
  ModalForm,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import type { EventListItem, MuteRuleBody, SuppressionItem } from '../data';
import { addMuteRule, deleteMuteRule, queryMuteRule } from '../service';
import Authorized from '@/components/Authorized';
import { PermissionSelector } from '@/utils/selectors';
import { Perm } from '@/utils/const';
import AddButton from '@/components/Buttons/AddButton';

export interface SuppressionTableDrawerProps {
  eventListItemList: EventListItem[];
  visible: boolean;
  handleVisible: (v: boolean) => void;
  modalVisible: boolean;
  handleModalVisible: (v: boolean) => void;
}

const SuppressionTableDrawer: React.FC<SuppressionTableDrawerProps> = ({
  eventListItemList,
  visible,
  handleVisible,
  modalVisible,
  handleModalVisible,
}) => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const permissions = useSelector(PermissionSelector);

  useEffect(() => {
    if (eventListItemList && eventListItemList.length) {
      formRef.current?.setFieldsValue({ data: eventListItemList });
    }
  }, [eventListItemList.map((item) => item.id).join()]);

  const columns: ProColumns<SuppressionItem>[] = [
    {
      title: 'Hostname',
      dataIndex: 'host_name',
      sorter: true,
    },
    {
      title: 'Brief',
      dataIndex: 'brief',
      sorter: true,
    },
    {
      title: 'Message',
      dataIndex: 'message',
      sorter: true,
    },
    {
      title: 'Creator',
      dataIndex: 'creator',
      sorter: true,
      editable: false,
    },
    {
      title: 'Expired Time',
      dataIndex: 'expire_datetime',
      sorter: true,
      valueType: 'dateTime',
      editable: false,
    },
    {
      title: 'Action',
      valueType: 'option',
      hideInTable: !permissions.includes(Perm.DELETE_MUTE_RULE),
      render: (text, record) => [
        <Popconfirm
          key="delete"
          title="Are you sure?"
          onConfirm={async () => {
            await deleteMuteRule(record.id);
            actionRef.current?.reload();
          }}
        >
          <Button type="link">delete</Button>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <>
      <Drawer
        title="Suppression Alert"
        visible={visible}
        onClose={() => {
          handleVisible(false);
        }}
        width="40%"
        style={{ zIndex: 900 }}
      >
        <ProTable<SuppressionItem>
          actionRef={actionRef}
          search={false}
          rowKey="id"
          columns={columns}
          toolbar={{
            actions: [
              <Authorized key="add" authority={Perm.CREATE_MUTE_RULE}>
                <AddButton
                  onClick={() => {
                    formRef?.current?.setFieldsValue({ data: [{}] });
                    handleModalVisible(true);
                  }}
                />
              </Authorized>,
            ],
          }}
          request={(params, defaultSorter, filter) => {
            let sorter: Record<string, 'descend' | 'ascend' | null> = {};
            if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
              sorter.expire_datetime = 'descend';
            } else {
              sorter = { ...defaultSorter };
            }
            return queryMuteRule({ ...params, sorter, filter });
          }}
          pagination={{ defaultPageSize: 10, pageSizeOptions: ['10', '50', '100', '200'] }}
        />
      </Drawer>
      <ModalForm<{ data: MuteRuleBody[] }>
        style={{ zIndex: 1000 }}
        title="Suppress Alert"
        width="800px"
        formRef={formRef}
        visible={modalVisible}
        onVisibleChange={handleModalVisible}
        onFinish={async ({ data }) => {
          await addMuteRule(data.filter((item) => !!item));
          handleModalVisible(false);
          formRef?.current?.resetFields();
          if (visible) {
            actionRef.current?.reload();
          }
        }}
        modalProps={{
          onCancel: () => {
            formRef?.current?.resetFields();
          },
        }}
      >
        <ProFormList
          name="data"
          creatorButtonProps={{ creatorButtonText: 'Add New' }}
          copyIconProps={{ tooltipText: 'duplicate' }}
          deleteIconProps={{ tooltipText: 'delete' }}
          rules={[
            {
              validator: async (_, value) => {
                if (value && value.length > 0) {
                  return;
                }
                throw new Error('No record can be submitted');
              },
            },
          ]}
        >
          <ProFormGroup>
            <ProFormText name="hostname" label="Hostname" width="xs" rules={[{ required: true }]} />
            <ProFormText name="brief" label="Brief" width="sm" rules={[{ required: true }]} />
            <ProFormTextArea
              name="message"
              label="Message"
              width="sm"
              rules={[{ required: true }]}
            />
          </ProFormGroup>
        </ProFormList>
      </ModalForm>
    </>
  );
};

export default SuppressionTableDrawer;
