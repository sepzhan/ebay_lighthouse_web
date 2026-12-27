import AutoRefresh from '@/components/AutoRefresh';
import DownloadCSVButton from '@/components/Buttons/DownloadButton';
import RequestButton from '@/components/Buttons/RequestButton';
import { EditableCell, EditableRow } from '@/components/EditableCell';
import renderExpandIcon from '@/components/ExpandIcon';
import { Robot } from '@/components/Icon';
import TableDropdown from '@/components/TableDropdown';
import { Perm } from '@/utils/const';
import type { extraQueryParam, FieldsTransform, ParamHandler } from '@/utils/data';
import { EnvConfigSelector, PermissionSelector, PreferenceSelector } from '@/utils/selectors';
import {
  addExtraQuery,
  callWithDebounce,
  handleDatetimeRangeParam,
  handleMultiValueParam,
  handlePartialValueParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  loadUrlState,
  secondsToHHMMSS,
  updateUrlFilters,
} from '@/utils/utils';
import { history } from '@@/core/history';
import { InfoCircleOutlined } from '@ant-design/icons';
import { FooterToolbar, PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ListToolBarProps, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { Button, message, Modal, Popconfirm, Space, Tag, Tooltip } from 'antd';
import moment from 'moment';
import { parse } from 'querystring';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useDispatch, useSelector } from 'umi';
import {
  cancelledStates,
  errorStates,
  fieldValueEnum,
  pendingStates,
  severityColor,
  tabMapping,
  timeoutStates,
} from '../const';
import type { EventCSVItem, EventListItem, NoteActionType, UnreadEvents } from '../data';
import {
  archivedEventUrl,
  createTicket,
  eventUrl,
  fetchUnreadEvents,
  markAsRead,
  operateEvent,
  queryEvent,
} from '../service';
import ExpandedRow from './ExpandedRow';
import LinkTicketModalForm from './LinkTicketModalForm';
import NoteTableDrawer from './NoteTableDrawer';
import RunningFlowStepModal from './RunningFlowStepModal';
import SuppressionTableDrawer from './SuppressionTableDrawer';
import TakeNoteModalForm from './TakeNoteModalForm';

const nextActionMapping = {
  unack: ['acked'],
  acked: ['troubleshooting', 'resolved'],
  troubleshooting: ['RCD', 'resolved'],
  RCD: ['troubleshooting', 'resolved'],
};

const actionNameMapping = {
  acked: 'Ack',
  troubleshooting: 'Troubleshooting',
  RCD: 'RCD',
  resolved: 'Resolve',
  linkTicket: 'Link to a Ticket',
};

const handleRecoveredParam: ParamHandler = (oldParams, newParams, field) => {
  if (oldParams[field] === 'yes') {
    newParams[field] = ['yes', 'nlf'];
  } else {
    newParams[field] = oldParams[field];
  }
  handleMultiValueParam(newParams, newParams, field);
};

const eventFieldsTransform: FieldsTransform = {
  recovered: handleRecoveredParam,
  hostname: handlePartialValueParam,
  extendeventinfo__related_interfaces: handlePartialValueParam,
  brief: handlePartialValueParam,
  message: handlePartialValueParam,
  incident_ticket_no: handlePartialValueParam,
  note: handlePartialValueParam,
  first_alert_time: handleDatetimeRangeParam,
  last_alert_time: handleDatetimeRangeParam,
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

const CSVHeaders = [
  { label: 'Hostname', key: 'hostname' },
  { label: 'Interface', key: 'related_interfaces' },
  { label: 'Brief', key: 'brief' },
  { label: 'Message', key: 'message' },
  { label: 'Severity', key: 'severity' },
  { label: 'First time Occurred', key: 'first_alert_time' },
  { label: 'Latest Alert Time', key: 'last_alert_time' },
  { label: 'Recovered', key: 'recovered' },
  { label: 'Self-Healing Status', key: 'flow_result_status' },
  { label: 'Status', key: 'operation_status' },
  { label: 'Last Operator', key: 'last_operator' },
  { label: 'INC No.', key: 'incident_ticket_no' },
  { label: 'Note', key: 'latest_note' },
  { label: 'Extra', key: 'extra' },
  { label: 'Act Time', key: 'act_time' },
  { label: 'Troubleshooting Time', key: 'troubleshooting_time' },
  { label: 'RCD Time', key: 'rcd_time' },
  { label: 'Resolve Time', key: 'resolve_time' },
  { label: 'Ack Time Cost', key: 'ack_time_cost' },
  { label: 'Respond Time Cost', key: 'respond_time_cost' },
  { label: 'RCD Time Cost', key: 'rcd_time_cost' },
  { label: 'Troubleshooting Time Cost', key: 'troubleshooting_time_cost' },
];

const handleCSVData = (data: EventListItem[]): EventCSVItem[] => {
  const retData: EventCSVItem[] = [];
  data.forEach((item) => {
    let operation;
    operation = item.operation_history.find((o) => o.operation === 'acked');
    const act_time = operation ? moment(operation.time).format('YYYY-MM-DD HH:mm:ss') : '';
    operation = item.operation_history.find((o) => o.operation === 'troubleshooting');
    const troubleshooting_time = operation
      ? moment(operation.time).format('YYYY-MM-DD HH:mm:ss')
      : '';
    operation = item.operation_history.find((o) => o.operation === 'RCD');
    const rcd_time = operation ? moment(operation.time).format('YYYY-MM-DD HH:mm:ss') : '';
    operation = item.operation_history.find((o) => o.operation === 'resolved');
    const resolve_time = operation ? moment(operation.time).format('YYYY-MM-DD HH:mm:ss') : '';
    const recovered = item.recovered === 'nfl' ? 'yes' : item.recovered;
    retData.push({
      ...item,
      act_time,
      troubleshooting_time,
      rcd_time,
      resolve_time,
      recovered,
      first_alert_time: moment(item.first_alert_time).format('YYYY-MM-DD HH:mm:ss'),
      last_alert_time: moment(item.last_alert_time).format('YYYY-MM-DD HH:mm:ss'),
      // @ts-ignore
      ack_time_cost: secondsToHHMMSS(item.ack_time_cost),
      // @ts-ignore
      respond_time_cost: secondsToHHMMSS(item.respond_time_cost),
      // @ts-ignore
      rcd_time_cost: secondsToHHMMSS(item.rcd_time_cost),
      // @ts-ignore
      troubleshooting_time_cost: secondsToHHMMSS(item.troubleshooting_time_cost),
    });
  });
  return retData;
};

const ConsoleTable: React.FC<{ console_: 'netops' | 'netsec_console' | 'vpn_console' }> = ({
  console_,
}) => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const [dataSource, setDataSource] = useState<EventListItem[]>([]);
  const [selectedRowsIDs, setSelectedRows] = useState<number[]>([]);
  const [unreadEvents, setUnreadEvents] = useState<number[]>([]);
  const [tab, setTab] = useState<string>('active');
  const [createMuteRuleModalVisible, handleMuteRuleModalVisible] = useState<boolean>(false);
  const [rcdModalVisible, setRcdModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<EventListItem | undefined>(undefined);
  const [currentQueries, setCurrentQueries] = useState<Record<string, any>>({});
  const [hasData, setHasData] = useState<boolean>(false);
  const [linkTicketModalVisible, handleLinkTicketModalVisible] = useState<boolean>(false);
  const [takeNoteModalVisible, handleTakeNoteModalVisible] = useState<boolean>(false);
  const [muteRuleDrawerVisible, handleMuteRuleDrawerVisible] = useState<boolean>(false);
  const [detailModalVisible, handleDetailModalVisible] = useState<boolean>(false);

  const { smartITUrl } = useSelector(EnvConfigSelector);
  const { snowUrl } = useSelector(EnvConfigSelector);
  const permissions = useSelector(PermissionSelector);
  const preference = useSelector(PreferenceSelector);
  const dispatch = useDispatch();

  const selectedRowsState = dataSource.filter((item) => selectedRowsIDs.includes(item.id));
  const isHistoryTab = tab === tabMapping.historical;

  const [rendered, setRendered] = useState<boolean>(false);
  const [noteDrawerVisible, setNoteDrawerVisible] = useState<boolean>(false);
  const [noteDrawerId, setNoteDrawerId] = useState<number>();
  const [noteAction, handleNoteAction] = useState<NoteActionType>('new');
  const [rootCauseRequired, setRootCauseRequired] = useState(false);

  useEffect(() => {
    setRendered(true);
    const filters = loadUrlFilters(formRef);
    const queryFromHistory = parse(history.location.search);
    if (filters?.event_id && queryFromHistory.detailModalVisible) {
      handleDetailModalVisible(true);
      setCurrentRow({ id: filters.event_id } as EventListItem);
    }
    loadUrlState('tab', (t: string) => {
      document.getElementById(`console-table-${t}`)?.click();
    });
  }, []);

  // noteModalForm visibleChange
  useEffect(() => {
    if (!noteDrawerVisible) actionRef.current?.reload();
  }, [noteDrawerVisible]);

  const setTabWithUrl = useCallback(
    (t: string) => {
      setTab(t);
      const filters = { ...loadUrlFilters(formRef), tab: t };
      updateUrlFilters(filters);
    },
    [tab],
  );

  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { alertConsoleColumnMap: map },
      });
    },
    [dispatch],
  );

  const updatePageSizePreference = useCallback(
    (pageSize) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { alertConsolePageSize: pageSize },
      });
    },
    [dispatch],
  );

  const expandedRowRender = useCallback(
    (record: EventListItem) => <ExpandedRow id={record.id} count={record.alert_count} tab={tab} />,
    [tab],
  );

  const expandIcon = useCallback(
    ({ record, ...rest }) => {
      const color = unreadEvents.includes(record.id) ? '#ff4d4f' : '#1890ff';
      return renderExpandIcon('alert_count', color, (expanded) => {
        if (!expanded && unreadEvents.includes(record.id)) {
          markAsRead(record.id);
          setUnreadEvents(unreadEvents.filter((i) => i !== record.id));
        }
      })({ record, ...rest });
    },
    [unreadEvents],
  );

  const extraQueryParams: extraQueryParam[] = useMemo(
    () => [
      {
        key: 'operation_status',
        condition: 'addIfNotExists',
        value: ['unack', 'acked', 'troubleshooting', 'RCD', 'closed', 'resolved', 'self-healing'],
      },
      {
        key: 'console',
        condition: 'addAlways',
        value: console_,
      },
    ],
    [console_],
  );

  const toolbar: ListToolBarProps = useMemo(
    () => ({
      menu: {
        type: 'tab',
        items: [
          {
            key: tabMapping.active,
            label: <span id={`console-table-${tabMapping.active}`}>Active Alerts</span>,
          },
          {
            key: tabMapping.unack,
            label: <span id={`console-table-${tabMapping.unack}`}>Unacknowledged</span>,
          },
          {
            key: tabMapping.inProgress,
            label: <span id={`console-table-${tabMapping.inProgress}`}>In Progress</span>,
          },
          {
            key: tabMapping.historical,
            label: <span id={`console-table-${tabMapping.historical}`}>History</span>,
          },
        ],
        onChange: (key) => {
          setTabWithUrl(key as string);
          actionRef.current?.reloadAndRest?.();
        },
      },
      actions: [
        // auto refresh
        <AutoRefresh key="auto" actionRef={actionRef} />,
        // download button
        <DownloadCSVButton
          key="download"
          params={currentQueries}
          url={isHistoryTab ? archivedEventUrl : eventUrl}
          headers={CSVHeaders}
          handleData={handleCSVData}
          hasData={hasData}
        />,
      ],
    }),
    [tab, currentQueries, hasData],
  );

  const multiSelection = useMemo(() => {
    if (selectedRowsState.length === 0) return null;
    // get intersection of each selected row
    let commonNextAction: string[] = nextActionMapping[selectedRowsState[0].operation_status] || [];
    selectedRowsState.forEach((record) => {
      commonNextAction = commonNextAction.filter((value) =>
        nextActionMapping[record.operation_status]?.includes(value),
      );
    });
    const incTicketAction: boolean =
      selectedRowsState.filter((s) => s.incident_ticket_no !== '').length === 0;
    if (incTicketAction) {
      commonNextAction = commonNextAction.concat(['linkTicket']);
    }

    return (
      <FooterToolbar
        extra={
          <div>
            Selected <a style={{ fontWeight: 600 }}>{selectedRowsState.length}</a> items&nbsp;&nbsp;
          </div>
        }
      >
        {commonNextAction.map((nextAction) => (
          <RequestButton
            key={nextAction}
            type="primary"
            disabled={!permissions.includes(Perm.UPDATE_ALERT_STATUS)}
            onClick={async () => {
              if (
                nextAction === 'resolved' &&
                selectedRowsState.some((item) => !item.is_root_cause)
              ) {
                // force user taking note first
                message.warn({
                  content: `Please remark the root cause and followed actions (if any) on every Alert. ${
                    selectedRowsState.filter((item) => !item.is_root_cause).length
                  } left`,
                  duration: 5,
                  style: { marginTop: '20vh' },
                });
                return;
              }
              if (nextAction === 'RCD') {
                // suggest user add a suppression alert
                setRcdModalVisible(true);
              }
              if (nextAction === 'linkTicket') {
                const ids = selectedRowsState.map((r) => r.id);
                setSelectedRows(ids);
                handleLinkTicketModalVisible(true);
                return;
              }
              await Promise.all(
                selectedRowsState.map((r) => operateEvent(r.id, { operation_status: nextAction })),
              );
              actionRef.current?.reload();
            }}
          >
            {actionNameMapping[nextAction]}
          </RequestButton>
        ))}
        <Button
          key="take-note"
          type="primary"
          disabled={!permissions.includes(Perm.UPDATE_ALERT_STATUS)}
          onClick={() => {
            setRootCauseRequired(false);
            handleTakeNoteModalVisible(true);
          }}
        >
          Take Note
        </Button>
      </FooterToolbar>
    );
  }, [selectedRowsState]);

  const linkTicketModalForm = useMemo(
    () => (
      <LinkTicketModalForm
        visible={linkTicketModalVisible}
        handleVisible={handleLinkTicketModalVisible}
        actionRef={actionRef}
        eventID={selectedRowsIDs}
      />
    ),
    [linkTicketModalVisible, currentRow],
  );

  const takeNoteModalForm = useMemo(() => {
    const eventIDList = currentRow ? [currentRow.id] : selectedRowsState.map((i) => i.id);
    return (
      <TakeNoteModalForm
        visible={takeNoteModalVisible}
        handleVisible={handleTakeNoteModalVisible}
        actionRef={actionRef}
        noteAction={noteAction}
        eventIDList={eventIDList}
        rootCauseRequired={rootCauseRequired}
        tab={tab}
      />
    );
  }, [tab, takeNoteModalVisible, selectedRowsState, currentRow]);

  const suppressionTableDrawer = useMemo(
    () => (
      <SuppressionTableDrawer
        eventListItemList={
          currentRow ? [currentRow] : selectedRowsState.length ? selectedRowsState : []
        }
        visible={muteRuleDrawerVisible}
        handleVisible={handleMuteRuleDrawerVisible}
        modalVisible={createMuteRuleModalVisible}
        handleModalVisible={handleMuteRuleModalVisible}
      />
    ),
    [currentRow, selectedRowsState, muteRuleDrawerVisible, createMuteRuleModalVisible],
  );

  const columns: ProColumns<EventListItem>[] = useMemo(
    () => [
      {
        title: 'Hostname',
        dataIndex: 'hostname',
        sorter: true,
        render: (dom) => (
          <Link
            to={{
              pathname: `/inventory/device/all`,
              search: `?filters=%7B"name"%3A"${dom}"%2C"status"%3A%5B"prod"%2C"maintain"%5D%7D`,
            }}
            target="_blank"
          >
            <div>{dom}</div>
          </Link>
        ),
      },
      {
        title: 'Interface',
        dataIndex: 'related_interfaces',
        hideInTable: console_ !== 'netops' || tab === 'historical',
        hideInSearch: true,
        render: (dom, record) => {
          if (record.related_interfaces && record.related_interfaces !== '') {
            const names = record.related_interfaces.split(',');
            return names.map((item, index) => {
              const name = item.split(':');
              return (
                <Link
                  to={{
                    pathname: `/inventory/interface`,
                    search: `?filters=%7B"device_name"%3A"${name[0]}"%2C"name"%3A"${name[1]}"%7D`,
                  }}
                  target="_blank"
                  key={index}
                >
                  <div>{name[0]}</div>
                  <div>{name[1]}</div>
                </Link>
              );
            });
          } else {
            return '-';
          }
        },
      },
      {
        title: 'Interface',
        dataIndex: 'extendeventinfo__related_interfaces',
        sorter: true,
        hideInTable: true,
        hideInSearch: console_ !== 'netops' || tab === 'historical',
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
        title: 'Severity',
        dataIndex: 'severity',
        sorter: true,
        fieldProps: { mode: 'multiple' },
        render: (_, record) => (
          <Space>
            <Tag color={severityColor[record.severity]}>{record.severity}</Tag>
          </Space>
        ),
        valueEnum: fieldValueEnum.severity,
      },
      {
        title: 'First time Occurred',
        dataIndex: 'first_alert_time',
        valueType: 'dateTime',
        sorter: true,
        hideInSearch: true,
      },
      {
        title: 'First time Occurred',
        dataIndex: 'first_alert_time',
        valueType: 'dateTimeRange',
        hideInTable: true,
      },
      {
        title: 'Latest Alert Time',
        dataIndex: 'last_alert_time',
        valueType: 'dateTime',
        sorter: true,
        hideInSearch: true,
      },
      {
        title: 'Latest Alert Time',
        dataIndex: 'last_alert_time',
        valueType: 'dateTimeRange',
        hideInTable: true,
      },
      {
        title: 'Recovered',
        dataIndex: 'recovered',
        valueEnum: fieldValueEnum.recovered,
        hideInSearch: true,
      },
      {
        title: 'Recovered',
        dataIndex: 'recovered',
        sorter: true,
        valueEnum: {
          yes: { text: 'Yes' },
          no: { text: 'No' },
          flapping: { text: 'Flapping' },
        },
        hideInTable: true,
      },
      {
        title: 'Self-Healing Status',
        dataIndex: 'flow_result_status',
        fieldProps: { mode: 'multiple' },
        valueEnum: fieldValueEnum.flowResultStatus,
        hideInTable: console_ !== 'netops',
        render: (_, record) => {
          if (record.operation_status !== 'self-healing') {
            return '-';
          }
          let color = 'green';
          if (
            errorStates.includes(record.flow_result_status) ||
            timeoutStates.includes(record.flow_result_status) ||
            cancelledStates.includes(record.flow_result_status)
          ) {
            color = 'red';
          }
          if (pendingStates.includes(record.flow_result_status)) {
            color = 'orange';
          }
          return (
            <Button
              type="text"
              onClick={() => {
                handleDetailModalVisible(true);
                setCurrentRow(record);
              }}
              // @ts-ignore
              icon={<Robot style={{ color }} />}
            />
          );
        },
      },
      {
        title: 'Status',
        dataIndex: 'operation_status',
        sorter: true,
        fieldProps: { mode: 'multiple' },
        valueEnum: fieldValueEnum.operation_status,
        onCell: () => ({ style: { whiteSpace: 'nowrap' } }),
        render: (text, record) => {
          if (record.operation_status === 'self-healing') {
            return '-';
          }
          return (
            <TableDropdown
              disabled={
                !permissions.includes(Perm.UPDATE_ALERT_STATUS) ||
                ['closed', 'resolved'].includes(record.operation_status)
              }
              onSelect={async (key) => {
                message.destroy();
                if (key === 'resolved' && (!record.latest_note || !record.is_root_cause)) {
                  // force user taking note first
                  setCurrentRow(record);
                  handleTakeNoteModalVisible(true);
                  handleNoteAction('resolved');
                  setRootCauseRequired(true);
                  message.warn('Please remark the root cause and followed actions (if any).', 0);
                  return;
                }
                if (key === 'RCD') {
                  // suggest user add a suppression alert
                  setCurrentRow(record);
                  handleNoteAction('RCD');
                  setRcdModalVisible(true);
                  setRootCauseRequired(false);
                }
                const success = await handleOperateEvent(record.id, key);
                if (success && actionRef.current) {
                  actionRef.current.reload();
                }
              }}
              menus={[
                {
                  name: 'Ack',
                  key: 'acked',
                  disabled: !(record.operation_status === 'unack'),
                },
                {
                  name: 'Troubleshooting',
                  key: 'troubleshooting',
                  disabled: !(
                    record.operation_status === 'acked' || record.operation_status === 'RCD'
                  ),
                },
                {
                  name: 'RCD',
                  key: 'RCD',
                  disabled: !(record.operation_status === 'troubleshooting'),
                },
                {
                  name: 'Resolve',
                  key: 'resolved',
                  disabled: !(
                    record.operation_status === 'acked' ||
                    record.operation_status === 'troubleshooting' ||
                    record.operation_status === 'RCD'
                  ),
                },
              ]}
            >
              {fieldValueEnum.operation_status[record.operation_status]?.text}
            </TableDropdown>
          );
        },
      },
      {
        title: 'Operation History',
        dataIndex: 'operation_history',
        hideInSearch: true,
        render: (_, record) => {
          if (record.operation_history.length === 0) {
            return '-';
          }
          const last_operation = record.operation_history[record.operation_history.length - 1];
          const last_operation_datetime = moment(last_operation.time).format('MM-DD HH:mm:ss');
          // const last_operation_text = `${last_operation_datetime} ${last_operation.user} ${last_operation.operation}`;
          return (
            <Tooltip
              title={record.operation_history.map((item) => {
                const datetime = moment(item.time).format('MM-DD HH:mm:ss');
                return <div key={datetime}>{`${datetime} ${item.user} ${item.operation}`}</div>;
              })}
            >
              <div style={{ whiteSpace: 'nowrap' }}>{last_operation_datetime}</div>
              <div>{last_operation.user}</div>
              <div>
                {last_operation.operation}
                <span>...</span>
              </div>
            </Tooltip>
          );
        },
      },
      {
        title: 'Last Operator',
        dataIndex: 'last_operator',
        sorter: true,
      },
      {
        title: 'INC No.',
        dataIndex: 'incident_ticket_no',
        sorter: true,
        render: (text, record) => {
          if (isHistoryTab) {
            return text;
          } else if (record.incident_ticket_t_id !== '' && record.incident_ticket_no === '') {
            return <div> Syncing </div>;
          } else if (record.incident_ticket_no !== '') {
            const url =
              record.incident_ticket_no?.length > 10
                ? `${smartITUrl}${text}`
                : `${snowUrl}/nav_to.do?uri=%2Fincident.do%3Fsysparm_view%3DStandard%26sysparm_query%3Dnumber%253D${record.incident_ticket_no}`;
            return (
              <a href={`${url}`} target="_blank" rel="noreferrer">
                {text}
              </a>
            );
          } else {
            return (
              <TableDropdown
                disabled={!permissions.includes(Perm.CREATE_INCIDENT_TICKET)}
                menus={[
                  {
                    name: (
                      <Popconfirm
                        title="Do you want to create a new INC ticket?"
                        onConfirm={async () => {
                          const response = await createTicket(record.id);
                          if (response.id) actionRef.current?.reload();
                        }}
                      >
                        <Button type="text">Create Ticket</Button>
                      </Popconfirm>
                    ),
                    key: 'create',
                  },
                  {
                    name: (
                      <Button
                        type="text"
                        onClick={() => {
                          setCurrentRow(record);
                          setSelectedRows([record.id]);
                          handleLinkTicketModalVisible(true);
                        }}
                      >
                        Link to a Ticket
                      </Button>
                    ),
                    key: 'link',
                  },
                ]}
              >
                INC TICKET
              </TableDropdown>
            );
          }
        },
      },
      {
        title: 'Note',
        dataIndex: 'latest_note',
        hideInSearch: true,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        render: (text, record) =>
          text && text !== '-' ? (
            <div style={{ overflow: 'auto', maxWidth: 150, maxHeight: 120, textAlign: 'center' }}>
              {record.note_count > 0 && (
                <Button
                  type="link"
                  onClick={() => {
                    setNoteDrawerId(record.id);
                    setNoteDrawerVisible(true);
                  }}
                >
                  see all notes({record.note_count})
                </Button>
              )}

              <div style={{ textAlign: 'center' }}>
                {record.latest_note.length > 30
                  ? record.latest_note?.substring(0, 30) + '...'
                  : text}
              </div>
            </div>
          ) : (
            <span
              style={{ padding: '0 50px', textAlign: 'center', float: 'left' }}
              onClick={() => {
                setNoteDrawerId(record.id);
                setNoteDrawerVisible(true);
              }}
            >
              -
            </span>
          ),
      },
      {
        title: 'Note',
        dataIndex: 'notes__content__icontains',
        hideInTable: true,
      },
      {
        title: 'Event ID',
        dataIndex: 'id',
      },
      {
        title: 'Transaction ID',
        dataIndex: 'incident_ticket_t_id',
        hideInSearch: true,
      },
    ],
    [tab, smartITUrl, permissions],
  );

  const rowSelection = isHistoryTab
    ? false
    : {
        // @ts-ignore
        onChange: (_, selectedRows: EventListItem[]) => {
          setSelectedRows(selectedRows.map((item) => item.id));
          setCurrentRow(undefined);
        },
      };

  return (
    <PageContainer
      extra={[
        <Button
          key="suppress"
          onClick={() => {
            setCurrentRow(undefined);
            handleMuteRuleDrawerVisible(true);
          }}
        >
          Suppression Alert
          <Tooltip title="Suppressed alert will be muted for 24 hours and released automatically when time's up.">
            <InfoCircleOutlined />
          </Tooltip>
        </Button>,
      ]}
    >
      <ProTable<EventListItem>
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
        search={{
          labelWidth: 140,
        }}
        scroll={{ x: '100%' }}
        rowClassName={() => 'editable-row'}
        components={{
          body: {
            row: EditableRow,
            cell: EditableCell,
          },
        }}
        beforeSearchSubmit={(params) => {
          addExtraQuery(params, extraQueryParams);
          return handleQueryParamsBeforeSubmit(params, eventFieldsTransform);
        }}
        onSubmit={(params) => {
          params['tab'] = tab;
          updateUrlFilters(params);
        }}
        onReset={() => updateUrlFilters({ tab })}
        request={async (params, defaultSorter, filter) => {
          let sorter: Record<string, 'descend' | 'ascend' | null> = {};
          if (!defaultSorter || Object.keys(defaultSorter).length === 0) {
            sorter.last_alert_time = 'descend';
          } else {
            sorter = { ...defaultSorter };
          }
          const resp = await queryEvent(
            { ...params, sorter, filter, tab },
            setCurrentQueries,
            setHasData,
          );
          if (resp.success) setDataSource(resp.data);
          return resp;
        }}
        columns={columns}
        expandable={{
          expandedRowRender,
          expandIcon,
        }}
        rowSelection={rowSelection}
        onLoadingChange={(loading) => {
          if (loading) {
            fetchUnreadEvents().then((data: UnreadEvents) => setUnreadEvents(data.events));
          }
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100'],
          pageSize: rendered ? undefined : preference.alertConsolePageSize,
          onChange: (_, pageSize) => {
            if (pageSize !== preference.alertConsolePageSize) {
              callWithDebounce(
                async () => updatePageSizePreference(pageSize),
                'updatePageSizePreference',
                500,
              );
            }
          },
        }}
        columnsState={{
          value: rendered ? preference.alertConsoleColumnMap : {},
          onChange: (map) => {
            updateColumnPreference(map);
          },
        }}
        toolbar={toolbar}
      />
      {multiSelection}
      {linkTicketModalForm}
      {takeNoteModalForm}
      {suppressionTableDrawer}
      <NoteTableDrawer
        tab={tab}
        event_id={noteDrawerId as number}
        visible={noteDrawerVisible}
        handleVisible={setNoteDrawerVisible}
      />
      <RunningFlowStepModal
        visible={detailModalVisible}
        onCancel={() => handleDetailModalVisible(false)}
        even_id={currentRow?.id}
      />
      <Modal
        visible={rcdModalVisible}
        title={null}
        footer={null}
        onCancel={() => setRcdModalVisible(false)}
      >
        <div style={{ textAlign: 'center' }}>
          <h2>Great!You have RCD'd this event!</h2>
          <h2>What would you like to do next?</h2>
          <br />
          <Button
            type="primary"
            onClick={() => {
              handleTakeNoteModalVisible(true);
              setRcdModalVisible(false);
              handleNoteAction('RCD');
            }}
          >
            Take a Note
          </Button>
          <br />
          <br />
          <Button
            type="primary"
            onClick={() => {
              handleMuteRuleModalVisible(true);
              setRcdModalVisible(false);
            }}
          >
            Suppress the event for 24 hrs
          </Button>
          <br />
          <br />
          <Button type="primary" onClick={() => setRcdModalVisible(false)}>
            Nothing
          </Button>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default ConsoleTable;
