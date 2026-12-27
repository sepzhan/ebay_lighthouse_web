import type { actionButtonType, CancelOrApproveRequestType, PageType } from '@/pages/toolbox/data';
import { approvePortProvisioningWorkflow } from '@/pages/toolbox/service';
import { Perm } from '@/utils/const';
import { PermissionSelector, UserSelector } from '@/utils/selectors';
import { ReloadOutlined, WarningOutlined } from '@ant-design/icons';
import type { StepsProps } from 'antd';
import { Button, Collapse, Modal, Popconfirm, Skeleton, Steps, Tooltip } from 'antd';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'umi';
import {
  confirmNodeName,
  confirmStageName,
  ErrorWorkNodeStatus,
  FlowStatusEnum,
  WorkNodesDetailEnum,
} from '../const';
import type { Flow, FlowWorkNodesDetail } from '../data';
import { approveWorkflowCR, getApprovedResults, getWorkFlowById, workflowRetry } from '../service';
import styles from '../styles.less';
import { isWarnStage } from '../utils';
import './LBCertRenewalDetailModal.less';

const { Step } = Steps;
const { Panel } = Collapse;

type ModalProps = {
  visible: boolean;
  onCancel: (e: React.MouseEvent<HTMLElement>) => void;
  workflowID: number | null;
  currentPage: PageType;
  isShareApproval?: boolean;
  handleUpdateProvisioningModalVisible?: (visible: boolean) => void;
  setNodeIndex?: (nodeIndex: number | null) => void;
  updatedWan?: boolean;
};

const showKeys: Record<'label' | 'value', string>[] = [
  { label: 'inputs', value: 'inputs' },
  { label: 'outputs', value: 'outputs' },
  { label: 'start_at', value: 'start at' },
  { label: 'end_at', value: 'end at' },
  { label: 'description', value: 'description' },
];

const renderVariable = (key: string, value: string | number) => (
  <p key={key} className={styles.modalVariables}>
    <span>{key}: </span>
    <span>{value}</span>
  </p>
);

const LBCertRenewalDetailModal: React.FC<ModalProps> = ({
  visible,
  onCancel,
  workflowID,
  currentPage,
  isShareApproval,
  handleUpdateProvisioningModalVisible,
  setNodeIndex,
  updatedWan,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [is_approved, setIsApproved] = useState<boolean>(false);
  const [data, setData] = useState<Flow | null>(null);
  const permissions = useSelector(PermissionSelector);
  const user = useSelector(UserSelector);
  const [isSameCreator, setIsSameCreator] = useState<boolean>(false);
  const [showApproveError, setShowApproveError] = useState<boolean>(false);
  const [showApprovedButton, setShowApprovedButton] = useState<boolean>(false);

  useEffect(() => {
    if (workflowID) {
      setLoading(true);
      getWorkFlowById(workflowID, currentPage).then((resp) => {
        setData(resp);
        const hasDetail =
          resp.flow_progress_detail[2] && resp.flow_progress_detail[2].work_nodes_detail;
        if (currentPage === 'quick_allow_list' && hasDetail) {
          const macAddress =
            resp.flow_progress_detail[0].work_nodes_detail[0].inputs.mac_address[0];
          const alreadyChecked = hasDetail.filter(
            (item) => item.node_name === 'check workflow is approved',
          );
          const getApprovedApi = async () => {
            const res = await getApprovedResults({ result: 'no_result', mac_address: macAddress });
            const detail = res.results[0];
            if (detail) {
              setIsSameCreator(detail.request_user === user.Corpid);
              const isApproved = detail.is_approved !== null;
              setShowApprovedButton(alreadyChecked.length === 1 && !isApproved);
            }
          };
          getApprovedApi();
        }
        setLoading(false);
      });
    }
    if (!visible) {
      setShowApproveError(false);
      setShowApprovedButton(false);
    }
  }, [workflowID, visible]);
  const clickRefresh = () => {
    setLoading(true);
    setShowApproveError(false);
    if (workflowID) {
      getWorkFlowById(workflowID, currentPage).then((resp) => {
        setData(resp);
        setLoading(false);
      });
    }
  };

  useEffect(() => {
    clickRefresh();
  }, [updatedWan]);

  const approveButton = (name: actionButtonType, nodeIndex?: number) => (
    <Popconfirm
      disabled={isSameCreator}
      title={
        name === 'Yes' || name === 'Rerun'
          ? 'Are you sure?'
          : `"Do you want to ${is_approved ? `${name}` : 'reject'} this CR?"`
      }
      onConfirm={async () => {
        const approveParams: CancelOrApproveRequestType = {
          workflow: workflowID,
          operation: is_approved ? 'approve' : name === 'Rerun' ? 'skip' : 'reject',
          operator: user.Corpid,
          node_index: nodeIndex,
        };
        switch (currentPage) {
          case 'quick_allow_list':
            await approveWorkflowCR(workflowID, is_approved);
            setShowApprovedButton(false);
            break;
          case 'port_provisioning':
            await approvePortProvisioningWorkflow(approveParams, currentPage);
            break;
          case 'ZTO_provisioning':
            if (name === 'Update' && handleUpdateProvisioningModalVisible) {
              handleUpdateProvisioningModalVisible(true);
              if (setNodeIndex && nodeIndex) setNodeIndex(nodeIndex);
            } else {
              await approvePortProvisioningWorkflow(
                approveParams,
                currentPage,
                name === 'Yes' || name === 'Rerun' ? 'Confirm' : name,
              );
              clickRefresh();
            }
            break;
          default:
            break;
        }
      }}
    >
      {name === 'Approve' && (
        <Button
          type="primary"
          ghost
          style={{ marginLeft: 25, marginBottom: 10 }}
          onClick={() => {
            if (isSameCreator) {
              setShowApproveError(true);
            } else {
              setIsApproved(false);
            }
          }}
        >
          Reject
        </Button>
      )}
      <Button
        type="primary"
        style={{ marginLeft: 20, marginBottom: 10 }}
        onClick={() => {
          if (isSameCreator) {
            setShowApproveError(true);
          } else {
            setIsApproved(true);
          }
        }}
      >
        {name}
      </Button>
      {name === 'Rerun' && (
        <Button
          type="primary"
          ghost
          style={{ marginLeft: 25, marginBottom: 10 }}
          onClick={() => {
            if (isSameCreator) {
              setShowApproveError(true);
            } else {
              setIsApproved(false);
            }
          }}
        >
          Skip
        </Button>
      )}
      {name === 'Yes' && (
        <Button
          type="primary"
          ghost
          style={{ marginLeft: 25, marginBottom: 10 }}
          onClick={() => {
            if (isSameCreator) {
              setShowApproveError(true);
            } else {
              setIsApproved(false);
            }
          }}
        >
          No
        </Button>
      )}
      {showApproveError && (
        <div style={{ marginLeft: 20, marginBottom: 20, color: 'red' }}>
          Approver must be different from request creator.
        </div>
      )}
    </Popconfirm>
  );

  const approveContent = (nodeDetail: FlowWorkNodesDetail) => {
    switch (currentPage) {
      case 'port_provisioning':
        if (
          permissions.includes(Perm.APPROVE_PORT_PROVISIONING_WORKFLOW) &&
          nodeDetail.inputs.requester !== user.Corpid &&
          nodeDetail.status === 'waiting_for_approve'
        ) {
          return approveButton('Approve', nodeDetail.node_index);
        }
        return null;
      case 'ZTO_provisioning':
        if (nodeDetail.status === 'waiting_for_approve') {
          if (
            permissions.includes(Perm.APPROVE_ZTO_PROVISIONING_WORKFLOW) &&
            nodeDetail.inputs.requester !== user.Corpid &&
            nodeDetail.node_name === 'request_approval'
          ) {
            return approveButton('Approve', nodeDetail.node_index);
          } else if (
            permissions.includes(Perm.CONFIRM_ZTO_PROVISIONING_WORKFLOW) &&
            nodeDetail.node_name === 'confirm_cabling'
          ) {
            return approveButton('Confirm', nodeDetail.node_index);
          } else if (
            permissions.includes(Perm.CONFIRM_ZTO_PROVISIONING_WORKFLOW) &&
            nodeDetail.node_name === 'confirm_submit_Corp_NetSec_VPN_ATOM_requests'
          ) {
            return approveButton('Yes', nodeDetail.node_index);
          } else if (
            permissions.includes(Perm.CONFIRM_ZTO_PROVISIONING_WORKFLOW) &&
            nodeDetail.node_name === 'confirm_submit_Corp_NetSec_VPN_ATOM_requests_again'
          ) {
            return approveButton('Yes', nodeDetail.node_index);
          } else if (
            permissions.includes(Perm.UPDATE_ZTO_PROVISIONING_WORKFLOW) &&
            nodeDetail.node_name === 'update_mx_wan1_info'
          ) {
            return approveButton('Update', nodeDetail.node_index);
          } else if (
            permissions.includes(Perm.UPDATE_ZTO_PROVISIONING_WORKFLOW) &&
            nodeDetail.node_name === 'rerun_verification'
          ) {
            return approveButton('Rerun', nodeDetail.node_index);
          } else if (
            permissions.includes(Perm.CONFIRM_ZTO_PROVISIONING_WORKFLOW) &&
            nodeDetail.node_name === 'confirm_update_all_to_prod'
          ) {
            return approveButton('Confirm', nodeDetail.node_index);
          } else {
            return null;
          }
        }
        return null;
      default:
        break;
    }
  };
  let children = <Skeleton />;
  if (!loading && data) {
    const outerSteps: React.ReactNode[] = [];
    let outerCurrentStep = 0;
    let progressStatus: StepsProps['status'];
    switch (data.status) {
      case FlowStatusEnum.GoodEnd:
        progressStatus = 'finish';
        break;
      case FlowStatusEnum.Running:
        progressStatus = 'process';
        break;
      default:
        progressStatus = 'error';
    }
    data.flow_progress_detail.forEach((progressDetail, progressIndex) => {
      if (progressDetail.work_nodes_detail.length === 0) {
        outerSteps.push(<Step key={progressDetail.stage_name} title={progressDetail.stage_name} />);
        return;
      }
      outerCurrentStep = progressIndex;
      let nodeStatus: StepsProps['status'] = 'finish';
      const innerSteps = progressDetail.work_nodes_detail.map((nodeDetail) => {
        if (nodeDetail.status === WorkNodesDetailEnum.Running) {
          nodeStatus = 'process';
        }
        if (ErrorWorkNodeStatus.includes(nodeDetail.status)) {
          nodeStatus = 'error';
        }
        const panelContent = showKeys.map((item) => {
          let content = nodeDetail[item.label];
          if (['inputs', 'outputs'].includes(item.label)) {
            content = JSON.stringify(content);
          }
          if (['start_at', 'end_at'].includes(item.label)) {
            content = content ? moment(content).format('YYYY-MM-DD HH:mm:ss') : null;
          }
          return renderVariable(item.value, content);
        });

        const retryButton = () => {
          return (
            <>
              <Popconfirm
                title="Do you want to retry this node?"
                onConfirm={async () => {
                  await workflowRetry(workflowID!, nodeDetail.node_index, currentPage);
                  setLoading(true);
                  getWorkFlowById(workflowID!, currentPage).then((resp) => {
                    setData(resp);
                    setLoading(false);
                  });
                }}
              >
                <Button type="text" icon={<ReloadOutlined />} size="small" />
              </Popconfirm>
            </>
          );
        };
        const innerHeader =
          nodeStatus === 'error' ? (
            <span>
              {nodeDetail.node_name}{' '}
              <Tooltip title={nodeDetail.error_info}>
                <WarningOutlined className={styles.error} />
              </Tooltip>
              {data.status === FlowStatusEnum.ErrorPaused
                ? permissions.includes(Perm.RETRY_CERT_RENEW) && currentPage === 'cert_renew'
                  ? retryButton()
                  : permissions.includes(Perm.RETRY_QUICK_ALLOW_LIST) &&
                    currentPage === 'quick_allow_list'
                  ? retryButton()
                  : permissions.includes(Perm.RETRY_PORT_PROVISIONING) &&
                    currentPage === 'port_provisioning'
                  ? retryButton()
                  : permissions.includes(Perm.RETRY_PORT_PROVISIONING) &&
                    currentPage === 'workflow_dashboard'
                  ? retryButton()
                  : permissions.includes(Perm.RETRY_PORT_PROVISIONING) &&
                    currentPage === 'ZTO_provisioning'
                  ? retryButton()
                  : permissions.includes(Perm.RETRY_ZTO_MAINTENANCE) &&
                    currentPage === 'ZTO_maintenance'
                  ? retryButton()
                  : undefined
                : undefined}
            </span>
          ) : (
            <div>{nodeDetail.node_name}</div>
          );

        return (
          <Step
            key={nodeDetail.node_name}
            status={nodeStatus}
            title={
              <Collapse
                expandIconPosition={'left'}
                ghost
                style={{ marginTop: '-10px' }}
                defaultActiveKey={nodeDetail.status === 'waiting_for_approve' ? ['1'] : []}
              >
                <Panel header={innerHeader} key="1" style={{ fontSize: '0.9em' }}>
                  {approveContent(nodeDetail)}
                  {panelContent}
                </Panel>
              </Collapse>
            }
          />
        );
      });
      const isCreateCr = progressDetail.stage_name === 'create CR and send email';
      const collapseNodeName =
        confirmStageName.includes(progressDetail.stage_name) ||
        confirmNodeName.includes(progressDetail.stage_name);
      const collapseNode =
        (isCreateCr && isShareApproval) ||
        (collapseNodeName &&
          progressDetail.work_nodes_detail[progressDetail.work_nodes_detail.length - 1]?.status ===
            'waiting_for_approve');

      outerSteps.push(
        <Step
          key={progressDetail.stage_name}
          title={
            <Collapse
              expandIconPosition={'left'}
              ghost
              style={{ marginTop: '-8px' }}
              defaultActiveKey={collapseNode ? ['1'] : []}
            >
              <Panel
                header={
                  <span>
                    {isWarnStage(progressDetail) && (
                      <WarningOutlined
                        style={{
                          marginRight: '4px',
                          color: 'red',
                        }}
                      />
                    )}
                    {progressDetail.stage_name}
                  </span>
                }
                key="1"
                style={{ fontSize: '1.1em' }}
              >
                {isCreateCr && showApprovedButton && currentPage === 'quick_allow_list'
                  ? approveButton('Approve')
                  : null}
                <Steps
                  direction="vertical"
                  size="small"
                  current={progressDetail.work_nodes_detail.length - 1}
                >
                  {innerSteps}
                </Steps>
              </Panel>
            </Collapse>
          }
        />,
      );
    });
    children = (
      <Steps current={outerCurrentStep} status={progressStatus} direction="vertical">
        {outerSteps}
      </Steps>
    );
  }
  return (
    <Modal
      visible={visible}
      onCancel={onCancel}
      destroyOnClose={true}
      footer={[
        <Button
          key="refresh"
          type="primary"
          loading={loading}
          onClick={() => {
            clickRefresh();
          }}
        >
          Refresh
        </Button>,
      ]}
    >
      {children}
    </Modal>
  );
};

export default LBCertRenewalDetailModal;
