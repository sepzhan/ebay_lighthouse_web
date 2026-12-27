import request from '@/utils/request';

import type { rawQuery } from '@/utils/data';
import { queryItemList } from '@/utils/utils';

import type { PageType } from '@/pages/toolbox/data';
import type { Flow, Report } from './data';

const certRenewRecordUrl = '/lighthouse_flow/api/v1/cert_renew/record/';
const certRenewRecordReportUrl = '/lighthouse_flow/api/v1/cert_renew/report/';
const certRenewDetailUrlById = '/lighthouse_flow/api/v1/workflow/flow/cert_renew';
const workflowDashboardDetailUrlById = '/lighthouse_flow/api/v1/workflow/flow/workflow_dashboard';
const quickAllowListDetailUrlByCr = '/lighthouse_flow/api/v1/workflow/flow/cr-number';
const quickAllowListDetailUrlById = '/lighthouse_flow/api/v1/workflow/flow/quick_allow_list';
const portProvisioningDetailUrlById = '/lighthouse_flow/api/v1/workflow/flow/port_provisioning';
const ZTOProvisioningDetailUrlById = '/lighthouse_flow/api/v1/workflow/flow/ZTO_provisioning';
const certRenewRetryUrl = '/lighthouse_flow/api/v1/workflow/flow/cert_renew/retry/';
const quickAllowListRetryUrl = '/lighthouse_flow/api/v1/workflow/flow/quick_allow_list/retry/';
const workflowDashboardRetryUrl = '/lighthouse_flow/api/v1/workflow/flow/workflow_dashboard/retry/';
const portProvisioningRetryUrl = '/lighthouse_flow/api/v1/workflow/flow/port_provisioning/retry/';
const ZTOProvisioningRetryUrl = '/lighthouse_flow/api/v1/workflow/flow/ZTO_provisioning/retry/';
const approveWorkflowCRUrl = '/lighthouse_flow/api/v1/quick_allow_list/cr_is_approved';
const getApprovedResultUrl = '/lighthouse_flow/api/v1/quick_allow_list/macaddress_record_info/';
const workflowDashboardRecordUrl = '/lighthouse_flow/api/v1/workflow/flow/record/';
const workflowEventUrl = '/lighthouse_flow/api/v1/workflow/event/';
const ZTOMaintenanceDetailUrlById = '/lighthouse_flow/api/v1/workflow/flow/ZTO_maintenance';
const ZTOMaintenanceRetryUrl = '/lighthouse_flow/api/v1/workflow/flow/ZTO_maintenance/retry/';

// cert renew record
export async function queryCertRenewRecord(params: rawQuery) {
  return await queryItemList(certRenewRecordUrl, params);
}

// cert renew record report
export async function getCertRenewRecordReport(): Promise<Report> {
  return await request.get(certRenewRecordReportUrl);
}
const mappingFlowTDURL = {
  cert_renew: certRenewDetailUrlById,
  quick_allow_list: quickAllowListDetailUrlById,
  port_provisioning: portProvisioningDetailUrlById,
  workflow_dashboard: workflowDashboardDetailUrlById,
  ZTO_provisioning: ZTOProvisioningDetailUrlById,
  ZTO_maintenance: ZTOMaintenanceDetailUrlById,
};
// Get workflow detail by id cert renew or quick allow list
export async function getWorkFlowById(id: number, currentPage: PageType): Promise<Flow> {
  const url = mappingFlowTDURL[`${currentPage}`];
  return await request.get(`${url}/${id}/`);
}

// Get workflow detail by cr quick allow list
export async function getWorkFlowByCr(cr_number: string): Promise<Flow> {
  return await request.get(`${quickAllowListDetailUrlByCr}/${cr_number}/`);
}
const mappingFlowRetryURL = {
  cert_renew: certRenewRetryUrl,
  quick_allow_list: quickAllowListRetryUrl,
  port_provisioning: portProvisioningRetryUrl,
  workflow_dashboard: workflowDashboardRetryUrl,
  ZTO_provisioning: ZTOProvisioningRetryUrl,
  ZTO_maintenance: ZTOMaintenanceRetryUrl,
};
// cert renew or quick allow list workflow node retry
export async function workflowRetry(workflowID: number, nodeIndex: number, currentPage: string) {
  const url = mappingFlowRetryURL[`${currentPage}`];
  return await request.post(url, {
    data: { id: workflowID, node_index: nodeIndex },
  });
}

// qal approve ginza allowlist cr
export async function approveWorkflowCR(workflowID: number | null, is_approved: boolean) {
  return await request.put(`${approveWorkflowCRUrl}/${workflowID}/`, {
    data: { is_approved },
  });
}

// qal approve ginza allowlist results
export async function getApprovedResults(params: { result: string; mac_address: string[] }) {
  return await request(getApprovedResultUrl, {
    params,
  });
}

// workflow dashboard
export async function queryWorkflowDashboardRecord(params: rawQuery) {
  return await queryItemList(workflowDashboardRecordUrl, params);
}

export async function getFlowEventDetail(workflowID: number | null, currentPage: PageType) {
  return await request.get(`${workflowEventUrl}${currentPage}/${workflowID}/`);
}
