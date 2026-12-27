import { Perm } from '@/utils/const';
import { PermissionSelector, UserSelector } from '@/utils/selectors';
import { useSelector } from '@@/exports';
import { ModalForm } from '@ant-design/pro-form';
import type { ActionType } from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { Button, Popconfirm } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useMemo, useRef, useState } from 'react';
import type { CancelOrApproveRequestType, RequestDetailType } from '../data';
import { approvePortProvisioningWorkflow, cancelRequest } from '../service';

declare type ConfirmRequestProps = {
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  requestDetail: RequestDetailType;
  actionRef: MutableRefObject<ActionType | undefined>;
};

const RequestDetailModal: React.FC<ConfirmRequestProps> = ({
  visible,
  handleVisible,
  requestDetail,
  actionRef,
}) => {
  const formRef = useRef<FormInstance>();
  const user = useSelector(UserSelector);
  const [operationAction, setOperationAction] = useState<'approve' | 'reject' | 'cancel'>('cancel');
  const permissions = useSelector(PermissionSelector);
  const currentPage = 'port_provisioning';
  const cancelButton = useMemo(
    () => (
      <Popconfirm
        title={`"Do you want to ${operationAction} this CR?"`}
        onConfirm={async () => {
          const data: CancelOrApproveRequestType = {
            workflow: requestDetail.workflow,
            operation: 'cancel',
            operator: user.Corpid,
          };
          await cancelRequest(data, currentPage);
          handleVisible(false);
          actionRef.current?.reload();
        }}
      >
        <Button type="primary" onClick={async () => setOperationAction('cancel')}>
          Cancel My Request
        </Button>
      </Popconfirm>
    ),
    [requestDetail, user, operationAction, handleVisible, setOperationAction],
  );

  const approveButton = useMemo(
    () => (
      <Popconfirm
        title={`"Do you want to ${operationAction} this?"`}
        onConfirm={async () => {
          const approveParams: CancelOrApproveRequestType = {
            workflow: requestDetail.workflow,
            operation: operationAction,
            operator: user.Corpid,
            node_index: requestDetail.node_index,
          };
          await approvePortProvisioningWorkflow(approveParams, currentPage);
          handleVisible(false);
          actionRef.current?.reload();
        }}
      >
        <Button type="primary" ghost onClick={() => setOperationAction('reject')}>
          Reject
        </Button>
        <Button type="primary" onClick={() => setOperationAction('approve')}>
          Approve
        </Button>
      </Popconfirm>
    ),
    [requestDetail, user, handleVisible, operationAction, setOperationAction],
  );

  return (
    <ModalForm
      formRef={formRef}
      title="Request Details"
      submitter={{
        render: () => {
          if (
            requestDetail.approve_status === 'before approve' &&
            requestDetail.isSameUser &&
            permissions.includes(Perm.DELETE_PORT_PROVISIONING)
          ) {
            return [cancelButton];
          } else if (
            requestDetail.approve_status === 'on approve' &&
            requestDetail.flow_status !== 'canceled_end' &&
            requestDetail.isSameUser &&
            permissions.includes(Perm.DELETE_PORT_PROVISIONING)
          ) {
            return [cancelButton];
          } else if (
            requestDetail.approve_status === 'on approve' &&
            requestDetail.flow_status !== 'canceled_end' &&
            !requestDetail.isSameUser &&
            permissions.includes(Perm.APPROVE_PORT_PROVISIONING_WORKFLOW)
          ) {
            return [approveButton];
          } else {
            return [];
          }
        },
      }}
      visible={visible}
      onVisibleChange={(v) => {
        handleVisible(v);
        formRef.current?.resetFields();
      }}
      onFinish={async () => handleVisible(false)}
    >
      <h3>Business Justification</h3>
      <div>{requestDetail.business_justification}</div>
      <h3>Port Configurations</h3>
      {requestDetail.port_configurations?.map((item) => {
        return (
          <div key={item.interface_name}>
            {`${item.device_name}, ${item.interface_name}, ${item.description}, ${item.mode}, ${item.vlan_id}, ${item.admin_status}, ${item.voice_vlan}, ${item.dot1x} `}
          </div>
        );
      })}
    </ModalForm>
  );
};

export default RequestDetailModal;
