import request from '@/utils/request';

import type { rawQuery } from '@/utils/data';
import type {
  actionButtonType,
  CancelOrApproveRequestType,
  PageType,
  ZTOMaintenanceRequestType,
  ZtoRequestItem,
} from './data';

import { queryItemList } from '@/utils/utils';
import type {
  ConfirmRequestForm,
  CorrectWanRequestType,
  ModelBody,
  SwitchProvisioningRequestItem,
} from './data';
export const MACUrl = '/lighthouse/api/v1/net_tools/endpoint_info/';
const QALUrl = '/lighthouse_flow/api/v1/quick_allow_list/endpoint_allowlist_info_for_general/';
const portProvisioningRecordUrl =
  '/lighthouse_flow/api/v1/config_provisioning/port_provisioning_record/';
const portProvisioningSubmitUrl =
  '/lighthouse_flow/api/v1/config_provisioning/submit_port_provisioning_request/';
const portProvisioningTemplateUrl = '/lighthouse_flow/api/v1/workflow/node_operations/';
const portProvisioningCancelUrl = '/lighthouse_flow/api/v1/workflow/flow_operations/';
const addAllowListUrl = '/lighthouse_flow/api/v1/quick_allow_list/add_allowlist_for_general/';
const removeAllowListUrl = '/lighthouse_flow/api/v1/quick_allow_list/remove_allowlist_for_general/';
const requestZTOMaintenanceUrl = '/lighthouse_flow/api/v1/zto_maintenance/record/';
export const endpointOwnerSearchUrl = '/lighthouse/api/v1/net_tools/endpoint_owner/';
export const clearPassDeviceOwnerUrl = '/lighthouse/api/v1/net_tools/clear_pass_owner/';

// ZTO provisioning
export const ztoProvisioningRecordUrl = '/lighthouse_flow/api/v1/zto/record/';
export const ztoProvisioningRequestUrl = '/lighthouse_flow/api/v1/zto/request/';
export const ztoAddAccessSwitchRequestUrl =
  '/lighthouse_flow/api/v1/zto/add_access_switch_request/';
export const correctWanUrl = '/lighthouse_flow/api/v1/zto/wan_correct_record/';
// quick mac search
export async function queryMAC(params: rawQuery, setCurrentQueries: any, setHasData: any) {
  return await queryItemList(MACUrl, params, setCurrentQueries, setHasData);
}

// quick allow list
export async function queryQuickAllowList(data: rawQuery) {
  return await request.post(QALUrl, { data });
}

// addAllowList
export async function addAllowList(data: ConfirmRequestForm) {
  return await request.post(addAllowListUrl, { data });
}

// removeAllowList
export async function removeAllowList(data: ConfirmRequestForm) {
  return await request.post(removeAllowListUrl, { data });
}

// Endpoint Owner Search
export async function queryEndpointOwnerSearch(
  params: rawQuery,
  setCurrentQueries: any,
  setHasData: any,
) {
  return await queryItemList(endpointOwnerSearchUrl, params, setCurrentQueries, setHasData);
}

export async function queryClearPassDeviceOwner(
  params: rawQuery,
  setCurrentQueries: any,
  setHasData: any,
) {
  return await queryItemList(clearPassDeviceOwnerUrl, params, setCurrentQueries, setHasData);
}

export async function updateClearPassDeviceOwner(id: number, data: ModelBody) {
  return await request.patch(`${clearPassDeviceOwnerUrl}${id}/`, { data });
}

export async function deleteClearPassDeviceOwner(id: number) {
  return await request.delete(`${clearPassDeviceOwnerUrl}${id}/`);
}

export async function addClearPassDeviceOwner(data: ModelBody) {
  return await request.post(clearPassDeviceOwnerUrl, { data });
}

// port provisioning config
export async function submitRequest(data: SwitchProvisioningRequestItem[]) {
  return await request.post(portProvisioningSubmitUrl, { data });
}

export async function queryPortProvisioningRecord(params: rawQuery) {
  return await queryItemList(portProvisioningRecordUrl, params);
}

export async function cancelRequest(data: CancelOrApproveRequestType, currentPage: PageType) {
  return await request.post(portProvisioningCancelUrl + `${currentPage}`, { data });
}

export async function approvePortProvisioningWorkflow(
  data: CancelOrApproveRequestType,
  currentPage: PageType,
  name?: actionButtonType,
) {
  const url = name
    ? portProvisioningTemplateUrl + `${currentPage}/` + `${name}/`
    : portProvisioningTemplateUrl + `${currentPage}`;
  return await request.post(url, { data });
}

// ZTO provisioning
export async function getOrganizationNetworks(merakiUrl: string) {
  const getOrganizationNetworksUrl = `${merakiUrl}/networks`;
  return await request.get(getOrganizationNetworksUrl);
}
export async function getOrganizationDevices(merakiUrl: string) {
  const getOrganizationDevicesUrl = `${merakiUrl}/inventory/devices`;
  return await request.get(getOrganizationDevicesUrl);
}
export async function claimNetworkDevices(data: {
  orders: string[];
  serials: string[];
  merakiUrl: string;
}) {
  const claimNetworkDevicesUrl = `${data.merakiUrl}/inventory/claim`;
  return await request.post(claimNetworkDevicesUrl, { data });
}
export async function queryZtoProvisioningRecord(params: rawQuery) {
  return await queryItemList(ztoProvisioningRecordUrl, params);
}

export async function queryValidNetworkNames(params: rawQuery) {
  return await request.get(ztoProvisioningRecordUrl, { params: params });
}
export async function requestZTOCreateNetwork(data: ZtoRequestItem[]) {
  return await request.post(ztoProvisioningRequestUrl, { data });
}
export async function requestZTOAddAccessSwitch(data: ZtoRequestItem[]) {
  return await request.post(ztoAddAccessSwitchRequestUrl, { data });
}

export async function correctWan(data: CorrectWanRequestType) {
  return await request.post(correctWanUrl, { data });
}
// ZTO Maintenance

export async function queryZTOMaintenanceRecord(params: rawQuery) {
  return await queryItemList(requestZTOMaintenanceUrl, params);
}

export async function requestZTOMaintenance(data: ZTOMaintenanceRequestType) {
  return await request.post(requestZTOMaintenanceUrl, { data });
}

export async function cancelZTOMaintenance(data: {
  id: number | undefined;
  plan_end_at: Date;
  is_canceled?: boolean;
}) {
  return await request.patch(requestZTOMaintenanceUrl + `${data.id}`, { data });
}

export async function updateZTOMaintenance(data: ZTOMaintenanceRequestType) {
  return await request.patch(requestZTOMaintenanceUrl + `${data.id}`, { data });
}
export async function getMerakiOrgID() {
  const url = '/lighthouse_flow/api/v1/zto/proxy/organizations/';
  return await request.get(url);
}
