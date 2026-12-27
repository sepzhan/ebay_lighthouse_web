import LBCertRenewalDetailModal from '@/pages/automation-center/lb-cert-renewal/LBCertRenewalDetailModal';
import { history } from '@@/exports';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import { parse } from 'querystring';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { addAccessSwitchSopUrl, sopUrl } from '../const';
import type { EventApproveType, PageType } from '../data';
import { queryZtoProvisioningRecord } from '../service';
import EventDetailModal from './eventDetailModal';
import UpdateProvisioningModal from './updateProvisioningModal';
import ZTOPortProvisioningQuery from './ztoPortProvisioningQuery';
import ZTOPortProvisioningTable from './ztoPortProvisioningTable';

const ZTOPortProvisioning: React.FC<Record<string, never>> = () => {
  const actionRef = useRef<ActionType>();
  const [workflowModalVisible, handleWorkflowModalVisible] = useState<boolean>(false);
  const [workflowID, setWorkflowID] = useState<number | null>(null);
  const [eventStatus, setEventStatus] = useState<EventApproveType>({});
  const [showEventDetailModal, setEventDetailShow] = useState<boolean>(false);
  const [eventID, setEventID] = useState<number | null>(null);
  const [isShareApproval, setIsShareApproval] = useState<boolean>(false);
  const [updateProvisioningModalVisible, handleUpdateProvisioningModalVisible] =
    useState<boolean>(false);
  const [nodeIndex, setNodeIndex] = useState<number | null>(null);
  const [updatedWan, setUpdatedWan] = useState<boolean>(false);
  const onModalCancel = useCallback(() => {
    setUpdatedWan(false);
    handleWorkflowModalVisible(false);
  }, []);

  const [filterData, setFilterData] = useState<{ workflow__id: number }>({});
  const [rendered, setRendered] = useState<boolean>(false);

  const currentPage: PageType = 'ZTO_provisioning';

  useEffect(() => {
    setRendered(true);
    const queryFromHistory = parse(history.location.search);
    if (queryFromHistory && queryFromHistory['?filters']) {
      const filter = JSON.parse(queryFromHistory['?filters'] as string);
      queryZtoProvisioningRecord({ workflow__id: filter.flow_id }).then((res) => {
        const result = res.data[0];
        setEventID(result.event);
        setEventDetailShow(queryFromHistory.detailModalVisible);
        setEventStatus({
          approve_status: result.approve_status,
          flow_status: result.flow_status,
          workflow: result.workflow,
          node_index: result.current_node_index,
        });
      });
      setFilterData({ workflow__id: filter.flow_id });
      setIsShareApproval(true);
    }
  }, []);

  return (
    <PageContainer
      extra={[
        <div key="mac_address">
          <div>
            Go to<a href={sopUrl}>{' SOP for Cisco Meraki Deployment by Automation'}</a>
          </div>
          <a href={addAccessSwitchSopUrl}>{'SOP for ZTO Add New Access Switches by Automation'}</a>
        </div>,
      ]}
    >
      <ZTOPortProvisioningQuery ztoActionRef={actionRef} />
      <ZTOPortProvisioningTable
        setEventID={setEventID}
        setEventDetailShow={setEventDetailShow}
        setEventStatus={setEventStatus}
        setWorkflowID={setWorkflowID}
        handleWorkflowModalVisible={handleWorkflowModalVisible}
        filterData={filterData}
        rendered={rendered}
        actionRef={actionRef}
      />
      <UpdateProvisioningModal
        visible={updateProvisioningModalVisible}
        handleVisible={handleUpdateProvisioningModalVisible}
        workflow={workflowID}
        nodeIndex={nodeIndex}
        setUpdatedWan={setUpdatedWan}
      />
      <LBCertRenewalDetailModal
        visible={workflowModalVisible}
        workflowID={workflowID}
        onCancel={onModalCancel}
        currentPage={currentPage}
        isShareApproval={isShareApproval}
        handleUpdateProvisioningModalVisible={handleUpdateProvisioningModalVisible}
        setNodeIndex={setNodeIndex}
        updatedWan={updatedWan}
      />
      <EventDetailModal
        visible={showEventDetailModal}
        handleVisible={setEventDetailShow}
        eventID={eventID}
        actionRef={actionRef}
        eventStatus={eventStatus}
      />
    </PageContainer>
  );
};

export default ZTOPortProvisioning;
