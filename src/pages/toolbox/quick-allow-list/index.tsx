import LBCertRenewalDetailModal from '@/pages/automation-center/lb-cert-renewal/LBCertRenewalDetailModal';
import { getWorkFlowByCr } from '@/pages/automation-center/service';
import { Perm } from '@/utils/const';
import type { FieldsTransform } from '@/utils/data';
import { EnvConfigSelector, PermissionSelector, PreferenceSelector } from '@/utils/selectors';
import {
  handleMACParam,
  handleQueryParamsBeforeSubmit,
  loadUrlFilters,
  macReg,
  updateUrlFilters,
} from '@/utils/utils';
import { history } from '@@/core/history';
import { EyeOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType, ProColumns } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { Button, Form, Input, message, Tooltip } from 'antd';
import { parse } from 'querystring';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'umi';
import { macSearchPlaceholder, nalOptions, qalUserGuideUrl,qalReportUrl } from '../const';
import type { NetworkAllowList, PageType, QuickAllowListItem } from '../data';
import { queryQuickAllowList } from '../service';
import ConfirmRequestModal from './confirmRequestModal';

const fieldsTransform: FieldsTransform = {
  mac_address: handleMACParam,
};

const QuickAllowListTable: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const preference = useSelector(PreferenceSelector);
  const permissions = useSelector(PermissionSelector);
  const { snowUrl } = useSelector(EnvConfigSelector);
  const [tableData, setTableData] = useState<QuickAllowListItem[]>([]);
  const [selectedRows, setSelectedRows] = useState<QuickAllowListItem[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [conFirmRequestData, setConFirmRequestData] = useState<QuickAllowListItem[]>([]);
  const [allowListName, setAllowListName] = useState<string>();
  const [workflowID, setWorkflowID] = useState<number | null>(null);
  const [confirmRequestModalVisible, handleConfirmRequestModalVisible] = useState<boolean>(false);
  const [workflowModalVisible, handleWorkflowModalVisible] = useState<boolean>(false);
  const onModalCancel = useCallback(() => handleWorkflowModalVisible(false), []);
  const dispatch = useDispatch();
  const [rendered, setRendered] = useState<boolean>(false);
  const currentPage: PageType = 'quick_allow_list';
  const [isShareApproval, setIsShareApproval] = useState<boolean>(false);

  useEffect(() => {
    setRendered(true);
    loadUrlFilters(formRef);
    const queryFromHistory = parse(history.location.search);
    if (queryFromHistory && queryFromHistory['?filters']) {
      const filter = JSON.parse(queryFromHistory['?filters']);
      if (filter.workflowModalVisible) {
        handleWorkflowModalVisible(filter.workflowModalVisible);
        setWorkflowID(filter.workflowID);
        setIsShareApproval(true);
      }
    }
  }, []);
  const clearSelectedRows = useCallback(() => {
    setSelectedRowKeys([]);
    setSelectedRows([]);
  }, []);
  const updateColumnPreference = useCallback(
    (map) => {
      dispatch({
        type: 'preference/updatePreference',
        payload: { quickAllowListColumnMap: map },
      });
    },
    [dispatch],
  );
  const getCrColor = (status: string) => {
    const statusToColor = {
      ready: 'grey',
      running: 'grey',
      good_end: 'green',
      bad_end: 'green',
      not_match: 'red',
      timeout: 'red',
      error_terminated: 'red',
      error_paused: 'gold',
      canceled_end: 'grey',
    };
    return statusToColor[status];
  };
  const getOptionList = useMemo(() => {
    let optionsList: any = [];
    if (permissions.includes(Perm.NETWORK_ALLOW_LIST_ALL)) {
      optionsList = nalOptions[Perm.NETWORK_ALLOW_LIST_ALL];
    } else {
      const nalOptionsKeys = Object.keys(nalOptions);
      nalOptionsKeys.forEach((n) => {
        if (permissions.includes(Perm[n.toUpperCase()])) {
          const nameArray = nalOptions[Perm[n.toUpperCase()]];
          optionsList = optionsList.concat(nameArray);
        }
      });
    }
    const obj = {};
    optionsList = optionsList.reduce((cur: NetworkAllowList[], next: NetworkAllowList[]) => {
      if (!obj[next.name]) {
        obj[next.name] = true;
        cur.push(next);
      }
      return cur;
    }, []);
    return optionsList;
  }, [Perm]);

  const columns: ProColumns<QuickAllowListItem>[] = [
    {
      title: 'Network Allow List',
      valueType: 'select',
      dataIndex: 'network_allow_list',
      hideInTable: true,
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Please select Network Allow List',
          },
        ],
      },
      fieldProps: {
        onChange: (e: string) => {
          setAllowListName(e);
        },
      },
      valueEnum: () => {
        const options = {};
        getOptionList.map((item: NetworkAllowList) => {
          options[item.paramsName] = {
            text: (
              <Tooltip title={item.description} placement="rightTop">
                <div style={{ width: '100%' }}>{item.name}</div>
              </Tooltip>
            ),
          };
        });
        return options;
      },
    },
    {
      title: 'MAC Address',
      dataIndex: 'mac_address',
      fieldProps: {
        placeholder: macSearchPlaceholder,
      },
      sorter: true,
      formItemProps: {
        rules: [
          { required: true },
          {
            validator: (_, value) => {
              if (!value) return Promise.resolve();
              const macAddArr = value.trim().split(/\s+/);
              if (macAddArr.length > 200) {
                return Promise.reject(new Error('Max 200 MAC addresses'));
              }
              if (
                macAddArr
                  .filter((item: string) => item !== '')
                  .every((item: string) => macReg.test(item))
              ) {
                return Promise.resolve();
              }
              return Promise.reject(new Error(macSearchPlaceholder));
            },
          },
        ],
      },
    },
    {
      title: 'In Allow List?',
      dataIndex: 'in_allow_list',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: 'Existing Attributes',
      dataIndex: 'attributes',
      hideInSearch: true,
      sorter: true,
      render: (dom, record) =>
        record.attributes && permissions.includes(Perm.NETWORK_ALLOW_LIST_ALL) ? (
          <div>
            {Object.keys(record.attributes).map((item) => (
              <div key={item}>{`${item} = ${record.attributes[item]}`}</div>
            ))}
          </div>
        ) : (
          '-'
        ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      hideInSearch: true,
      filters: true,
      onFilter: true,
      valueEnum: {
        add: {
          text: 'add',
          status: 'add',
        },
        remove: {
          text: 'remove',
          status: 'remove',
        },
        check: {
          text: 'check',
          status: 'check',
        },
      },
      render: (dom, record) => {
        if (!record.workflow_id && record.action === 'check') {
          return <div>check</div>;
        } else {
          return (
            <a
              onClick={() => {
                if (record.action === 'add' || record.action === 'remove') {
                  setConFirmRequestData([record]);
                  handleConfirmRequestModalVisible(true);
                } else {
                  setWorkflowID(record.workflow_id);
                  handleWorkflowModalVisible(true);
                }
              }}
            >
              {dom}
            </a>
          );
        }
      },
    },
    {
      title: 'Related CR Workflow',
      dataIndex: 'cr_number',
      hideInSearch: true,
      render: (text, record) => {
        const mac_address = record.mac_address;
        let crData = record;
        tableData.forEach((item) => {
          if (item.mac_address === mac_address) {
            crData = item;
          }
        });
        return (
          <div>
            {crData.cr_number.map((item) => {
              if (item) {
                return (
                  <div key={item.cr_number}>
                    <a
                      href={`${snowUrl}nav_to.do?uri=/change_request.do?sysparm_query=number=${item.cr_number}&sysparm_view=Standard`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ marginRight: 10, color: getCrColor(item.status) }}
                    >
                      {item.cr_number}
                    </a>
                    <EyeOutlined
                      onClick={async () => {
                        const res = await getWorkFlowByCr(item.cr_number);
                        setWorkflowID(res.id);
                        handleWorkflowModalVisible(true);
                      }}
                    />
                  </div>
                );
              } else {
                return;
              }
            })}
            {record.cr_number.length > 4 && !crData.loadMoreClicked ? (
              <div
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  const newTableData = JSON.parse(JSON.stringify(tableData));
                  newTableData.forEach((t) => {
                    if (t.mac_address === mac_address) {
                      t.cr_number = record.cr_number;
                      t.loadMoreClicked = true;
                    }
                  });
                  setTableData(newTableData);
                }}
              >
                Load More
              </div>
            ) : null}
          </div>
        );
      },
    },
  ];

  const BulkButton = () => {
    if (selectedRows.length > 0) {
      const action = selectedRows[0].action;
      const ial = selectedRows[0].in_allow_list;
      const isSameType = selectedRows.every((item) => item.action === action);
      const isSameIAL = selectedRows.every((item) => item.in_allow_list === ial);
      if (isSameType && isSameIAL && ['add', 'remove'].includes(action)) {
        return (
          <Button
            type="primary"
            onClick={() => {
              setConFirmRequestData(selectedRows);
              handleConfirmRequestModalVisible(true);
            }}
          >
            Bulk {action}
          </Button>
        );
      }
      return null;
    }
    return null;
  };
  return (
    <PageContainer
      extra={[
        <div key="mac_address">
          <div>
            Go to
            <a href={qalUserGuideUrl}>{' User Guide'}</a>
            {' or'}
            <a href={qalReportUrl}>{' Report'}</a>
            {' Website Issue'}
          </div>
          <div style={{ marginTop: 10 }}>
            <Form>
              <Form.Item label="Search by CHG Number" name="chg_number">
                <Input.Search
                  placeholder="CHGxxxxxxxxxxx"
                  onSearch={async (e) => {
                    try {
                      const res = await getWorkFlowByCr(e.trim());
                      if (res.detail) {
                        message.warning(`${res.detail}`);
                      } else {
                        const roleName =
                          res.flow_progress_detail[2].work_nodes_detail[0].inputs.allowlist_name;
                        const isRoleName =
                          getOptionList.filter((item) => item.paramsName === roleName).length === 1;
                        if (isRoleName) {
                          setWorkflowID(res.id);
                          handleWorkflowModalVisible(true);
                        } else {
                          message.warning('Permission Denied');
                        }
                      }
                    } catch (error) {}
                  }}
                />
              </Form.Item>
            </Form>
          </div>
        </div>,
      ]}
    >
      <ProTable<QuickAllowListItem>
        actionRef={actionRef}
        formRef={formRef}
        rowKey="mac_address"
        search={{
          labelWidth: 'auto',
          span: 8,
        }}
        scroll={{ x: '100%' }}
        rowSelection={{
          selectedRowKeys,
          onChange: (_, rows) => {
            const keys = rows.map((item) => item.mac_address);
            setSelectedRowKeys(keys);
            setSelectedRows(rows);
          },
          preserveSelectedRowKeys: true,
        }}
        form={{
          ignoreRules: false,
        }}
        beforeSearchSubmit={(params) => {
          return handleQueryParamsBeforeSubmit(params, fieldsTransform);
        }}
        onSubmit={(params) => {
          setAllowListName(params.network_allow_list);
          updateUrlFilters(params);
        }}
        onReset={() => updateUrlFilters({})}
        request={async (params, ordering, filter) => {
          const p = { ...params, ordering };
          p['page'] = p.current;
          if (filter.action) {
            p['action'] = filter.action.join(',');
          }
          const res = await queryQuickAllowList({ ...p });
          const newTableData = JSON.parse(JSON.stringify(res.results));
          newTableData.forEach((r) => {
            r.loadMoreClicked = false;
            if (r.cr_number.length > 4) {
              r.cr_number = r.cr_number.slice(0, 4);
            }
          });
          setTableData(newTableData);
          return { data: res.results, success: true, total: res.count };
        }}
        manualRequest
        columns={columns}
        pagination={{
          defaultPageSize: 10,
          pageSizeOptions: ['10', '50', '100', '200'],
        }}
        columnsState={rendered ? preference.quickAllowListColumnMap : {}}
        onColumnsStateChange={(map) => {
          updateColumnPreference(map);
        }}
        toolBarRender={() => [BulkButton()]}
      />
      <ConfirmRequestModal
        actionRef={actionRef}
        visible={confirmRequestModalVisible}
        handleVisible={handleConfirmRequestModalVisible}
        conFirmRequestData={conFirmRequestData}
        allowListName={allowListName}
        clearSelectedRows={clearSelectedRows}
      />
      <LBCertRenewalDetailModal
        visible={workflowModalVisible}
        workflowID={workflowID}
        onCancel={onModalCancel}
        currentPage={currentPage}
        isShareApproval={isShareApproval}
      />
    </PageContainer>
  );
};

export default QuickAllowListTable;
