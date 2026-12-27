import Authorized from '@/components/Authorized';
import AddButton from '@/components/Buttons/AddButton';
import { EditableCell, EditableRow } from '@/components/EditableCell';
import { tabMapping } from '@/pages/alert/const';
import { Perm } from '@/utils/const';
import { PermissionSelector, UserSelector } from '@/utils/selectors';
import { InfoCircleOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Button, Drawer, Popconfirm, Tooltip } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'umi';
import type { NoteActionType, NoteItem } from '../data';
import { deleteAnyNote, deleteNote, queryNote } from '../service';
import TakeNoteModalForm from './TakeNoteModalForm';
export interface NoteTableDrawerProps {
  event_id: number;
  tab: string;
  visible: boolean;
  handleVisible: (v: boolean) => void;
}
const NoteTableDrawer: React.FC<NoteTableDrawerProps> = ({
  event_id,
  tab,
  visible,
  handleVisible,
}) => {
  const actionRef = useRef<ActionType>();
  const permissions = useSelector(PermissionSelector);
  const user = useSelector(UserSelector);
  const [modalVisible, handleModalVisible] = useState<boolean>(false);
  const [noteAction, handleNoteAction] = useState<NoteActionType>('new');
  const [noteDetail, setNoteDetail] = useState<NoteItem>();
  const [showSorter, setShowSorter] = useState<boolean>(true);
  useEffect(() => {
    if (visible) {
      actionRef.current?.reload();
    }
  }, [visible]);

  const columns: ProColumns<NoteItem>[] = [
    {
      title: (
        <Tooltip
          title="Note in RED is marked as Root Cause"
          onVisibleChange={(e) => {
            setShowSorter(!e);
          }}
          visible={!showSorter}
        >
          Note <InfoCircleOutlined />
        </Tooltip>
      ),
      dataIndex: 'content',
      sorter: showSorter,
      render: (text, record) => {
        const style = { width: 200 };
        return (
          <div
            style={record.is_root_cause ? { color: 'red', ...style } : style}
            onClick={() => {
              if (
                (permissions.includes(Perm.UPDATE_ANY_NOTE) ||
                  (permissions.includes(Perm.UPDATE_NOTE) && user.Corpid == record.user)) &&
                tab !== tabMapping.historical
              ) {
                setNoteDetail(record);
                handleModalVisible(true);
                handleNoteAction('edit');
              }
            }}
          >
            {text}
          </div>
        );
      },
    },
    {
      title: 'Creator',
      dataIndex: 'user',
      sorter: true,
      editable: false,
    },
    {
      title: 'Create Time',
      dataIndex: 'created_at',
      sorter: true,
      valueType: 'dateTime',
      editable: false,
    },
    {
      title: 'Root Cause',
      dataIndex: 'root_cause_type',
      sorter: true,
      editable: false,
    },
    {
      title: 'CR No.',
      dataIndex: 'cr_number',
      sorter: true,
      editable: false,
    },
    {
      title: 'CR Coordinator',
      dataIndex: 'cr_coordinator',
      sorter: true,
      editable: false,
    },
    {
      title: 'Action',
      valueType: 'option',
      hideInTable: tab === tabMapping.historical,
      render: (text, record) => [
        !permissions.includes(Perm.DELETE_ANY_NOTE) &&
        !(permissions.includes(Perm.DELETE_NOTE) && user.Corpid == record.user) ? (
          <Button type="link" disabled>
            delete
          </Button>
        ) : (
          <Popconfirm
            key="delete"
            title="Are you sure?"
            onConfirm={async () => {
              if (permissions.includes(Perm.DELETE_ANY_NOTE)) {
                await deleteAnyNote(event_id, record.id);
              } else {
                await deleteNote(event_id, record.id);
              }
              actionRef.current?.reload();
            }}
          >
            <Button type="link">delete</Button>
          </Popconfirm>
        ),
      ],
    },
  ];
  return (
    <>
      <Drawer
        title="Note History"
        visible={visible}
        onClose={() => {
          handleVisible(false);
        }}
        width="60%"
        style={{ zIndex: 900 }}
      >
        <ProTable<NoteItem>
          actionRef={actionRef}
          search={false}
          rowKey="id"
          columns={columns}
          rowClassName={() => 'editable-row'}
          components={{
            body: {
              row: EditableRow,
              cell: EditableCell,
            },
          }}
          toolbar={{
            actions:
              tab !== tabMapping.historical
                ? [
                    <Authorized key="add" authority={Perm.CREATE_NOTE}>
                      <AddButton
                        onClick={() => {
                          handleModalVisible(true);
                          handleNoteAction('new');
                          // if new note, reset noteDetail
                          if (noteDetail) {
                            noteDetail.content = '';
                            noteDetail.is_root_cause = false;
                            noteDetail.cr_number = null;
                            noteDetail.cr_coordinator = null;
                            noteDetail.root_cause_type = null;
                          }
                        }}
                      />
                    </Authorized>,
                  ]
                : [],
          }}
          request={(params, defaultSorter, filter) => {
            let sorter: Record<string, 'descend' | 'ascend' | null> = {};
            if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
              sorter.expire_datetime = 'descend';
            } else {
              sorter = { ...defaultSorter };
            }
            return queryNote({ ...params, event_id, sorter, filter }, tab);
          }}
          pagination={{ defaultPageSize: 10, pageSizeOptions: ['10', '50', '100', '200'] }}
        />
      </Drawer>
      <TakeNoteModalForm
        visible={modalVisible}
        handleVisible={handleModalVisible}
        actionRef={actionRef}
        noteDetail={noteDetail}
        noteAction={noteAction}
        eventIDList={[event_id]}
        tab={tab}
      />
    </>
  );
};

export default NoteTableDrawer;
