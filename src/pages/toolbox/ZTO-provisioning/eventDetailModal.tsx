import { getFlowEventDetail } from '@/pages/automation-center/service';
import type { CancelOrApproveRequestType, EventApproveType, PageType } from '@/pages/toolbox/data';
import { Perm } from '@/utils/const';
import { PermissionSelector, UserSelector } from '@/utils/selectors';
import { useSelector } from '@@/exports';
import { ModalForm } from '@ant-design/pro-form';
import type { ActionType } from '@ant-design/pro-table';
import type { FormInstance } from 'antd';
import { Button, Popconfirm, Skeleton } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { arrayNeedDisplay, mappingNetwork, mappingWan, noNeedDisplay } from '../const';
import { approvePortProvisioningWorkflow, cancelRequest } from '../service';
import { judgeNull } from '../utils';

declare type ConfirmRequestProps = {
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  eventID: number | null;
  actionRef: MutableRefObject<ActionType | undefined>;
  eventStatus: EventApproveType;
};

const EventDetailModal: React.FC<ConfirmRequestProps> = ({
  visible,
  handleVisible,
  eventID,
  eventStatus,
  actionRef,
}) => {
  const [eventDetail, setEventDetail] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [isSameUser, setIsSameUser] = useState<boolean>(false);
  const formRef = useRef<FormInstance>();
  const permissions = useSelector(PermissionSelector);
  const user = useSelector(UserSelector);
  const [operationAction, setOperationAction] = useState<'approve' | 'reject' | 'cancel'>('cancel');
  const currentPage: PageType = 'ZTO_provisioning';

  useEffect(() => {
    if (!visible) {
      setEventDetail({});
    }
    if (eventID && visible) {
      setLoading(true);
      getFlowEventDetail(eventID, currentPage).then((res) => {
        setIsSameUser(res.validated_data.requester === user.Corpid);
        setEventDetail(res);
        setLoading(false);
      });
    }
  }, [eventID, visible]);
  const cancelButton = useMemo(
    () => (
      <Popconfirm
        title={`"Do you want to ${operationAction} this CR?"`}
        onConfirm={async () => {
          const data: CancelOrApproveRequestType = {
            workflow: eventStatus.workflow,
            operation: 'cancel',
            operator: user.Corpid,
            node_index: 4,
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
    [eventStatus, eventID, user, operationAction, handleVisible, setOperationAction],
  );

  const approveButton = useMemo(
    () => (
      <Popconfirm
        title={`"Do you want to ${operationAction} this?"`}
        onConfirm={async () => {
          const approveParams: CancelOrApproveRequestType = {
            workflow: eventStatus.workflow,
            operation: operationAction,
            operator: user.Corpid,
            node_index: eventStatus.node_index,
          };
          await approvePortProvisioningWorkflow(approveParams, currentPage, 'Approve');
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
    [eventDetail, eventID, user, handleVisible, operationAction, setOperationAction],
  );

  const boldFont = (data: string) => <span style={{ fontWeight: 'bold' }}>{data}: </span>;
  const mappingString = (item: string) => {
    if (Object.keys(arrayNeedDisplay).includes(item)) {
      return (
        <div>
          {boldFont(arrayNeedDisplay[`${item}`])}
          {eventDetail.validated_data[`${item}`].join(', ')}
        </div>
      );
    } else if (item === 'claim_device_list') {
      return (
        <div>
          <div style={{ fontWeight: 'bold' }}>Hostname Mapping:</div>
          {eventDetail.validated_data.claim_device_list.map((detail: any) => {
            return (
              <div key={detail.network_name}>
                {`${judgeNull(detail.order_number)}, ${judgeNull(detail.model)}, ${judgeNull(
                  detail.mac_address,
                )}, ${judgeNull(detail.serial_number)}, ${judgeNull(detail.hostname)}`}
              </div>
            );
          })}
        </div>
      );
    } else if (item === 'zr01_wan1_config' || item === 'zr02_wan1_config') {
      return (
        <div>
          <div style={{ fontWeight: 'bold' }}>
            {item === 'zr01_wan1_config' ? '>>>WAN1 on ZR01<<<' : '>>>WAN1 on ZR02<<<'}
          </div>
          {Object.keys(mappingWan).map((label) => {
            const detail = eventDetail.validated_data[`${item}`][`${label}`];
            return (
              <div key={label}>
                <span style={{ fontWeight: 'bold' }}>{mappingWan[`${label}`]}: </span>
                <span>{detail === true ? 'true' : detail === false ? 'false' : detail}</span>
              </div>
            );
          })}
        </div>
      );
    } else if (noNeedDisplay.includes(item)) {
      return '';
    } else {
      return (
        <div>
          {boldFont(mappingNetwork[`${item}`])}
          {eventDetail.validated_data[`${item}`]}
        </div>
      );
    }
  };
  return (
    <ModalForm
      formRef={formRef}
      title="Event Details"
      visible={visible}
      onVisibleChange={(v) => {
        handleVisible(v);
        formRef.current?.resetFields();
      }}
      onFinish={async () => handleVisible(false)}
      width={800}
      submitter={{
        render: () => {
          if (
            eventStatus.approve_status === 'before approve' &&
            isSameUser &&
            permissions.includes(Perm.DELETE_ZTO_PROVISIONING)
          ) {
            return [cancelButton];
          } else if (
            eventStatus.approve_status === 'on approve' &&
            eventStatus.flow_status !== 'canceled_end' &&
            isSameUser &&
            permissions.includes(Perm.DELETE_ZTO_PROVISIONING)
          ) {
            return [cancelButton];
          } else if (
            eventStatus.approve_status === 'on approve' &&
            eventStatus.flow_status !== 'canceled_end' &&
            eventStatus.node_index === 4 &&
            !isSameUser &&
            permissions.includes(Perm.APPROVE_ZTO_PROVISIONING_WORKFLOW)
          ) {
            return [approveButton];
          } else {
            return [];
          }
        },
      }}
    >
      <Skeleton loading={loading}>
        {eventDetail.validated_data &&
          Object.keys(eventDetail.validated_data).map((item) => {
            return mappingString(item);
          })}
      </Skeleton>
    </ModalForm>
  );
};

export default EventDetailModal;
