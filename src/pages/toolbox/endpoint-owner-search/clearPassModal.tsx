import React, { MutableRefObject, useEffect, useRef, useState } from 'react';
import type { FormInstance } from 'antd';
import { Drawer, Button, Popconfirm } from 'antd';
import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import Authorized from '@/components/Authorized';
import AddButton from '@/components/Buttons/AddButton';
import { Perm } from '@/utils/const';
import {
  clearPassDeviceOwnerUrl,
  queryClearPassDeviceOwner,
  updateClearPassDeviceOwner,
  addClearPassDeviceOwner,
  deleteClearPassDeviceOwner,
} from '../service';
import { useSelector } from 'umi';
import { PermissionSelector } from '@/utils/selectors';
import { handlePartialValueParam, handleQueryParamsBeforeSubmit } from '@/utils/utils';
import ProTable, { ActionType, ProColumns } from '@ant-design/pro-table';
import type { ClearPassItem } from '../data';
import type { ModelBody } from '../data';
import { showError } from '@/utils/errorHandle';
import ProForm, { ModalForm, ProFormText } from '@ant-design/pro-form';
import type { FieldsTransform } from '@/utils/data';

declare type ClearPassModalProps = {
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  actionRef: MutableRefObject<ActionType | undefined>;
};
const clearPassFieldsTransform: FieldsTransform = {
  group_name: handlePartialValueParam,
  app_support_owner: handlePartialValueParam,
  app_sys: handlePartialValueParam,
  support_DL: handlePartialValueParam,
};

const ClearPassModal: React.FC<ClearPassModalProps> = ({ visible, handleVisible, actionRef }) => {
  const formRef = useRef<FormInstance>();
  const permissions = useSelector(PermissionSelector);
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<ClearPassItem | undefined>(undefined);
  const [modalVisible, handleModalVisible] = useState<boolean>(false);

  useEffect(() => {
    if (currentRow) {
      formRef.current?.setFieldsValue(currentRow);
    } else {
      formRef.current?.resetFields();
    }
  }, [currentRow]);

  const CSVHeaders = [
    { label: 'Group Name', key: 'group_name' },
    { label: 'App Support Owner', key: 'app_support_owner' },
    { label: 'App SysS', key: 'app_sys' },
    { label: 'SupportDL', key: 'support_DL' },
  ];
  const columns: ProColumns<ClearPassItem>[] = [
    {
      title: 'Group Name',
      dataIndex: 'group_name',
      sorter: true,
    },
    {
      title: 'App Support Owner',
      dataIndex: 'app_support_owner',
      sorter: true,
    },
    {
      title: 'App Sys',
      dataIndex: 'app_sys',
      sorter: true,
    },
    {
      title: 'SupportDL',
      dataIndex: 'support_DL',
      sorter: true,
    },
    {
      title: 'Action',
      valueType: 'option',
      hideInTable: ![Perm.UPDATE_CLEARPASS_DEVICE_OWNER, Perm.DELETE_CLEARPASS_DEVICE_OWNER].some(
        (i) => permissions.includes(i),
      ),
      render: (text, record) => [
        <Authorized key="edit" authority={[Perm.UPDATE_CLEARPASS_DEVICE_OWNER]}>
          <Button
            type="link"
            onClick={() => {
              setCurrentRow(record);
              handleModalVisible(true);
            }}
          >
            edit
          </Button>
        </Authorized>,
        <Authorized key="delete" authority={Perm.DELETE_CLEARPASS_DEVICE_OWNER}>
          <Popconfirm
            title="Are you sure?"
            onConfirm={async () => {
              try {
                await deleteClearPassDeviceOwner(record.id);
                actionRef.current?.reload();
              } catch (e) {
                showError(e);
                throw e;
              }
            }}
          >
            <Button type="link">delete</Button>
          </Popconfirm>
        </Authorized>,
      ],
    },
  ];
  return (
    <Drawer
      title="ClearPass Device Owner"
      visible={visible}
      width="70%"
      style={{ zIndex: 900 }}
      onClose={() => {
        handleVisible(false);
      }}
    >
      <ProTable<ClearPassItem>
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 'auto',
          collapsed: false,
        }}
        columns={columns}
        toolbar={{
          actions: [
            <Authorized key="add" authority={Perm.CREATE_CLEARPASS_DEVICE_OWNER}>
              <AddButton
                onClick={() => {
                  setCurrentRow(undefined);
                  handleModalVisible(true);
                }}
              />
            </Authorized>,
            <DownloadCSVButton
              key="download"
              fileName="ClearPass Device Owner"
              params={currentQueries}
              url={clearPassDeviceOwnerUrl}
              headers={CSVHeaders}
              hasData={hasData}
            />,
          ],
        }}
        beforeSearchSubmit={(params) => {
          return handleQueryParamsBeforeSubmit(params, clearPassFieldsTransform);
        }}
        request={(params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.group_name = 'ascend';
          } else {
            sorter = { ...defaultSorter };
          }
          return queryClearPassDeviceOwner(
            { ...params, sorter, filter },
            setCurrentQueries,
            setHasData,
          );
        }}
        pagination={{ defaultPageSize: 10, pageSizeOptions: ['10', '50', '100', '200'] }}
      />
      <ModalForm<ModelBody>
        title={currentRow ? 'Edit' : 'New'}
        width="400px"
        formRef={formRef}
        style={{ zIndex: 1000 }}
        visible={modalVisible}
        onVisibleChange={handleModalVisible}
        onFinish={async (formData) => {
          if (currentRow) {
            // update
            const { id } = currentRow;
            try {
              await updateClearPassDeviceOwner(id, formData);
            } catch (e) {
              showError(e, { formRef });
              return;
            }
            handleModalVisible(false);
            setCurrentRow(undefined);
            actionRef.current?.reload();
          } else {
            // create
            try {
              await addClearPassDeviceOwner(formData);
            } catch (e) {
              showError(e, { formRef });
              return;
            }
            handleModalVisible(false);
            actionRef.current?.reload();
          }
        }}
        modalProps={{
          onCancel: () => setCurrentRow(undefined),
        }}
      >
        <ProForm.Group>
          <ProFormText
            width="md"
            name="group_name"
            label="GroupName"
            rules={[{ required: true, max: 50 }]}
          />
          <ProFormText
            width="md"
            name="app_support_owner"
            label="AppSupportOwner"
            rules={[{ required: true, max: 50 }]}
          />
          <ProFormText
            width="md"
            name="app_sys"
            label="AppSysS"
            rules={[{ required: true, max: 50 }]}
          />
          <ProFormText
            width="md"
            name="support_DL"
            label="SupportDL"
            rules={[{ required: true, max: 50 }]}
          />
        </ProForm.Group>
      </ModalForm>
    </Drawer>
  );
};

export default ClearPassModal;
