import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Button, Drawer, Popconfirm } from 'antd';
import type { FormInstance } from 'antd';
import { useSelector } from 'umi';
import ProTable from '@ant-design/pro-table';
import type { ProColumns, ActionType } from '@ant-design/pro-table';
import ProForm, { ProFormText, ModalForm, ProFormDatePicker } from '@ant-design/pro-form';

import type { ModelBody, ModelItem } from '../data';
import { deleteModel, modelUrl, queryModel, updateModel, addModel } from '../service';
import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import type { extraQueryParam, FieldsTransform } from '@/utils/data';
import {
  addExtraQuery,
  handleDateRangeParam,
  handleDatetimeRangeParam,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
} from '@/utils/utils';
import { showError } from '@/utils/errorHandle';
import Authorized from '@/components/Authorized';
import { Perm } from '@/utils/const';
import { EditableFieldSelector, PermissionSelector } from '@/utils/selectors';
import AddButton from '@/components/Buttons/AddButton';

const modelFieldsTransform: FieldsTransform = {
  pid: handlePartialValueParam,
  eol: handleDateRangeParam,
  eos: handleDateRangeParam,
  eosw: handleDateRangeParam,
  eovs: handleDateRangeParam,
  created_at: handleDatetimeRangeParam,
  last_updated: handleDatetimeRangeParam,
};

const deviceModelFields = ['pid', 'id'];
const moduleModelFields = ['pid', 'eol', 'eos', 'eovs', 'eosw', 'id'];
const nullableFields = ['eol', 'eos', 'eovs', 'eosw'];

const diffChange = (formData: ModelBody, currentRow: ModelItem): Partial<ModelBody> => {
  const changedData: Partial<ModelBody> = {};
  Object.entries(formData).forEach(([key, value]) => {
    if (currentRow[key] !== value) {
      changedData[key] = value;
    }
  });
  Object.entries(currentRow).forEach(([key, value]) => {
    if (nullableFields.includes(key) && value && !(key in formData)) {
      changedData[key] = null;
    }
  });
  return changedData;
};

declare type ModelManagementProps = {
  type: 'device' | 'module';
  visible: boolean;
  handleVisible: any;
};

const ModelManagement: React.FC<ModelManagementProps> = ({ type, visible, handleVisible }) => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<ModelItem | undefined>(undefined);
  const [modalVisible, handleModalVisible] = useState<boolean>(false);
  const permissions = useSelector(PermissionSelector);
  const editableFieldsMapping = useSelector(EditableFieldSelector);

  const fieldsEditPermission = [Perm.UPDATE_MODEL, Perm.UPDATE_MODEL_PART].filter((i) =>
    permissions.includes(i),
  )[0];
  const editableFields: string[] | undefined = editableFieldsMapping[fieldsEditPermission];

  const canEdit = useCallback(
    (field) => !currentRow || editableFields?.length === 0 || editableFields?.includes(field),
    [currentRow, permissions, editableFieldsMapping],
  );

  const fields = type === 'device' ? deviceModelFields : moduleModelFields;

  useEffect(() => {
    if (currentRow) {
      formRef.current?.setFieldsValue(currentRow);
    } else {
      formRef.current?.resetFields();
    }
  }, [currentRow]);

  const extraQueryParams: extraQueryParam[] = [
    {
      key: 'type',
      condition: 'addAlways',
      value: type,
    },
  ];

  const CSVHeaders = [
    { label: 'PID', key: 'pid' },
    { label: 'EOL', key: 'eol' },
    { label: 'EOS', key: 'eos' },
    { label: 'EOVS', key: 'eovs' },
    { label: 'EOSW', key: 'eosw' },
  ]
    .filter((item) => fields.includes(item.key))
    .concat([
      { label: 'Create Date', key: 'created_at' },
      { label: 'Last Update Date', key: 'last_updated' },
    ]);

  const columns: ProColumns<ModelItem>[] = useMemo(() => {
    // @ts-ignore
    const columns1: ProColumns<ModelItem>[] = [
      {
        title: 'PID',
        dataIndex: 'pid',
        sorter: true,
      },
      {
        title: 'EOL',
        dataIndex: 'eol',
        sorter: true,
        valueType: 'date',
        hideInSearch: true,
      },
      {
        title: 'EOL',
        dataIndex: 'eol',
        valueType: 'dateRange',
        hideInTable: true,
      },
      {
        title: 'EOS',
        dataIndex: 'eos',
        sorter: true,
        valueType: 'date',
        hideInSearch: true,
      },
      {
        title: 'EOS',
        dataIndex: 'eos',
        valueType: 'dateRange',
        hideInTable: true,
      },
      {
        title: 'EOVS',
        dataIndex: 'eovs',
        sorter: true,
        valueType: 'date',
        hideInSearch: true,
      },
      {
        title: 'EOVS',
        dataIndex: 'eovs',
        valueType: 'dateRange',
        hideInTable: true,
      },
      {
        title: 'EOSW',
        dataIndex: 'eosw',
        sorter: true,
        valueType: 'date',
        hideInSearch: true,
      },
      {
        title: 'EOSW',
        dataIndex: 'eosw',
        valueType: 'dateRange',
        hideInTable: true,
      },
    ].filter((item) => fields.includes(item.dataIndex));
    const columns2: ProColumns<ModelItem>[] = [
      {
        title: 'Create Date',
        dataIndex: 'created_at',
        sorter: true,
        valueType: 'date',
        hideInSearch: true,
      },
      {
        title: 'Last Update Date',
        dataIndex: 'last_updated',
        sorter: true,
        valueType: 'date',
        hideInSearch: true,
      },
      {
        title: 'Model ID',
        dataIndex: 'id',
        valueType: 'digit',
        sorter: true,
      },
      {
        title: 'Action',
        valueType: 'option',
        hideInTable:
          ![Perm.UPDATE_MODEL_PART, Perm.UPDATE_MODEL, Perm.DELETE_MODEL].some((i) =>
            permissions.includes(i),
          ) || !(permissions.includes(Perm.UPDATE_MODEL) || type === 'module'),
        render: (text, record) => [
          <Authorized key="edit" authority={[Perm.UPDATE_MODEL, Perm.UPDATE_MODEL_PART]}>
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
          type === 'device' && (
            <Authorized key="delete" authority={Perm.DELETE_MODEL}>
              <Popconfirm
                title="Are you sure?"
                onConfirm={async () => {
                  try {
                    await deleteModel(record.id);
                    actionRef.current?.reload();
                  } catch (e) {
                    showError(e);
                    throw e;
                  }
                }}
              >
                <Button type="link">delete</Button>
              </Popconfirm>
            </Authorized>
          ),
        ],
      },
    ];
    return columns1.concat(columns2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <Drawer
      title="Model"
      visible={visible}
      width="70%"
      style={{ zIndex: 900 }}
      onClose={() => {
        handleVisible(false);
      }}
    >
      <ProTable<ModelItem>
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        columns={columns}
        toolbar={{
          actions: [
            type === 'device' && (
              <Authorized key="add" authority={Perm.CREATE_MODEL}>
                <AddButton
                  onClick={() => {
                    setCurrentRow(undefined);
                    handleModalVisible(true);
                  }}
                />
              </Authorized>
            ),
            <DownloadCSVButton
              key="download"
              fileName="-model"
              params={currentQueries}
              url={modelUrl}
              headers={CSVHeaders}
              hasData={hasData}
            />,
          ],
        }}
        beforeSearchSubmit={(params) => {
          addExtraQuery(params, extraQueryParams);
          return handleQueryParamsBeforeSubmit(params, modelFieldsTransform);
        }}
        request={(params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.last_updated = 'descend';
          } else {
            sorter = { ...defaultSorter };
          }
          return queryModel({ ...params, sorter, filter }, setCurrentQueries, setHasData);
        }}
        pagination={{ defaultPageSize: 10, pageSizeOptions: ['10', '50', '100', '200'] }}
      />
      <ModalForm<ModelBody>
        title={currentRow ? 'Edit Model' : 'New Model'}
        width="400px"
        formRef={formRef}
        style={{ zIndex: 1000 }}
        visible={modalVisible}
        onVisibleChange={handleModalVisible}
        onFinish={async (formData) => {
          if (currentRow) {
            // update
            const data = diffChange(formData, currentRow);
            if (Object.keys(data).length > 0) {
              const { id } = currentRow;
              try {
                await updateModel(id, data);
              } catch (e) {
                showError(e, { formRef });
                return;
              }
              handleModalVisible(false);
              setCurrentRow(undefined);
              actionRef.current?.reload();
            }
          } else {
            // create
            formData.type = type;
            try {
              await addModel(formData);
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
            name="pid"
            label="PID"
            disabled={!canEdit('pid')}
            rules={[{ required: true, max: 32 }]}
          />
          {fields.includes('eol') && (
            <ProFormDatePicker width="md" name="eol" label="EOL" disabled={!canEdit('eol')} />
          )}
          {fields.includes('eos') && (
            <ProFormDatePicker width="md" name="eos" label="EOS" disabled={!canEdit('eos')} />
          )}
          {fields.includes('eovs') && (
            <ProFormDatePicker width="md" name="eovs" label="EOVS" disabled={!canEdit('eovs')} />
          )}
          {fields.includes('eosw') && (
            <ProFormDatePicker width="md" name="eosw" label="EOSW" disabled={!canEdit('eosw')} />
          )}
        </ProForm.Group>
      </ModalForm>
    </Drawer>
  );
};

export default ModelManagement;
