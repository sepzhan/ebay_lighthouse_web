import React, { useState, useRef } from 'react';
import { Button, Drawer, Popconfirm } from 'antd';
import type { FormInstance } from 'antd';
import ProTable from '@ant-design/pro-table';
import type { ProColumns, ActionType } from '@ant-design/pro-table';
import ProForm, { ProFormText, ModalForm } from '@ant-design/pro-form';

import type { TagType, PageType, TagBody } from '../data';
import { addTag, deleteTag, editTag, queryTag } from '../service';
import { showError } from '@/utils/errorHandle';
import { Perm } from '@/utils/const';
import Authorized from '@/components/Authorized';
import AddButton from '@/components/Buttons/AddButton';

const TagManagement: React.FC<{ visible: boolean; handleVisible: any; currentPage: PageType }> = ({
  visible,
  handleVisible,
  currentPage,
}) => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const tagAuthorities = {
    addAuthority: {
      location: Perm.CREATE_LOCATION_TAG,
      device: Perm.CREATE_DEVICE_TAG,
      interface: Perm.CREATE_INTERFACE_TAG,
    },
    deleteAuthority: {
      location: Perm.DELETE_LOCATION_TAG,
      device: Perm.DELETE_DEVICE_TAG,
      interface: Perm.DELETE_INTERFACE_TAG,
    },
    editAuthority: {
      location: Perm.UPDATE_LOCATION_TAG,
      device: Perm.UPDATE_DEVICE_TAG,
      interface: Perm.UPDATE_INTERFACE_TAG,
    },
  };

  const [currentRow, setCurrentRow] = useState<TagType | undefined>(undefined);
  const [editModalVisible, handleEditModalVisible] = useState<boolean>(false);
  const [addModalVisible, handleAddModalVisible] = useState<boolean>(false);

  const columns: ProColumns<TagType>[] = [
    {
      title: 'Name',
      dataIndex: 'name',
    },
    {
      title: 'Description',
      dataIndex: 'description',
    },
    {
      title: 'Action',
      valueType: 'option',
      render: (text, record) => [
        <Authorized key="edit" authority={tagAuthorities.editAuthority[currentPage]}>
          <Button
            type="link"
            onClick={() => {
              setCurrentRow(record);
              handleEditModalVisible(true);
            }}
          >
            edit
          </Button>
        </Authorized>,
        <Authorized key="delete" authority={tagAuthorities.deleteAuthority[currentPage]}>
          <Popconfirm
            title="Are you sure?"
            onConfirm={async () => {
              try {
                await deleteTag(record.id, currentPage);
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
      title="Tag"
      visible={visible}
      width="40%"
      style={{ zIndex: 900 }}
      onClose={() => {
        handleVisible(false);
      }}
    >
      <ProTable<TagType>
        actionRef={actionRef}
        search={false}
        rowKey="id"
        columns={columns}
        toolbar={{
          actions: [
            <Authorized key="add" authority={tagAuthorities.addAuthority[currentPage]}>
              <AddButton onClick={() => handleAddModalVisible(true)} />
            </Authorized>,
          ],
        }}
        options={{
          density: false,
          reload: true,
          setting: false,
        }}
        request={(params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.expire_datetime = 'descend';
          } else {
            sorter = { ...defaultSorter };
          }
          return queryTag({ ...params, sorter, filter }, currentPage);
        }}
        pagination={{ defaultPageSize: 10, pageSizeOptions: ['10', '50', '100', '200'] }}
      />
      <ModalForm
        title="Add Tag"
        width="400px"
        formRef={formRef}
        style={{ zIndex: 1000 }}
        visible={addModalVisible}
        onVisibleChange={handleAddModalVisible}
        onFinish={async (formData) => {
          try {
            await addTag(formData as TagBody, currentPage);
          } catch (e) {
            showError(e, { formRef });
            return;
          }
          handleAddModalVisible(false);
          actionRef.current?.reload();
        }}
      >
        <ProForm.Group>
          <ProFormText rules={[{ required: true }]} width="md" name="name" label="Name" />
          <ProFormText
            rules={[{ required: true }]}
            width="md"
            name="description"
            label="Description"
          />
        </ProForm.Group>
      </ModalForm>
      {currentRow && (
        <ModalForm
          title="Edit Location Tag"
          width="400px"
          style={{ zIndex: 1000 }}
          visible={editModalVisible}
          onVisibleChange={handleEditModalVisible}
          initialValues={currentRow}
          onFinish={async (formData) => {
            if (currentRow) {
              const { id } = currentRow;
              try {
                await editTag(id, currentPage, formData as Partial<TagBody>);
              } catch (e) {
                showError(e, { formRef });
                return;
              }
              handleEditModalVisible(false);
              setCurrentRow(undefined);
              actionRef.current?.reload();
            }
          }}
          modalProps={{
            onCancel: () => setCurrentRow(undefined),
          }}
        >
          <ProForm.Group>
            <ProFormText width="md" name="name" label="Name" />
            <ProFormText width="md" name="description" label="Description" />
          </ProForm.Group>
        </ModalForm>
      )}
    </Drawer>
  );
};

export default TagManagement;
