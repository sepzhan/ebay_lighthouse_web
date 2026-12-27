export declare type MacItem = {
  description: string;
  device_name: string;
  interface_name: string;
  ip_addr: null | string;
  is_expired: boolean;
  last_sync_time: string | Date;
  mac_addr: string;
  vlan: string;
};
export declare type CrType = {
  cr_number: string;
  status: string;
};
export declare type QuickAllowListItem = {
  workflow_id: number | null;
  mac_address: string;
  in_allow_list: string;
  action: string;
  network_allow_list: string;
  cr_number: CrType[];
  loadMoreClicked?: boolean;
  attributes: string;
};
export declare type ConfirmRequestForm = {
  mac_address: string[];
  allowlist_name: string;
  business_justification: string;
  request_type: 'add' | 'remove';
  team_email: string;
  user: string;
};

export declare type NetworkAllowList = {
  name: string;
  description: string;
  paramsName: string;
};

export declare type PageType =
  | 'cert_renew'
  | 'quick_allow_list'
  | 'port_provisioning'
  | 'workflow_dashboard'
  | 'ZTO_provisioning'
  | 'ZTO_maintenance';

export declare type EndpointOwnerSearchItem = {
  id: number;
  device_name: string;
  endpoint_name: string;
  endpoint_owner: string;
  endpoint_type: string;
  is_expired: boolean;
  last_sync_time: string;
  platform: string;
  switch_port: string;
  endpoint_mac: string;
  port_status: boolean;
};

export declare type ClearPassItem = {
  id: number;
  group_name: string;
  app_support_owner: string;
  app_sys: string;
  support_DL: string;
};

export declare type ModelBody = {
  id?: number;
  group_name: string;
  app_support_owner: string;
  app_sys: string;
  support_DL: string;
};

export declare type SwitchProvisioningTableItem = {
  id: number;
  created_at: string;
  requester: string;
  node_status: string;
  flow_status: string;
  workflow_status:
    | 'in_progress'
    | 'running'
    | 'error_paused'
    | 'error_terminated'
    | 'issue, done'
    | 'done'
    | 'waiting_for_approval'
    | 'canceled';
  business_justification: string;
  port_configurations: SwitchProvisioningRequestItem[];
  workflow: number | null;
  approve_status: 'before approve' | 'on approve' | 'after approve';
  current_node_index: number;
};

export declare type DeviceNameOptionsType = {
  label: string;
  value: string | number;
  status: string;
  serial_number: string;
  device_type: string;
  device_model: string;
};

export declare type DeviceTypeOptionsType = {
  label: string;
  value: string;
};

export declare type DeviceNameType = {
  name: string;
  loading: boolean;
  options: DeviceNameOptionsType[];
  display: 'none' | 'block';
};

export declare type InterfaceType = {
  name: string;
  loading: boolean;
  options: DeviceTypeOptionsType[];
  display: 'none' | 'block';
};

export declare type SwitchProvisioningQueryItem = {
  id: number;
  device_name: DeviceNameType;
  interface_name: InterfaceType;
  description: string;
  remove_description: boolean;
  vlan_id: number | null;
  trunk: boolean;
  admin_status: 'up' | 'down' | undefined;
  validateMessage: string;
  isRouter: false;
  voice_vlan: boolean;
  dot1x: 'add_dot1x' | 'remove_dot1x' | undefined;
};

export declare type SwitchProvisioningRequestItem = {
  device_name: string;
  interface_name: string;
  description: string;
  vlan_id: number | '-';
  mode: 'access' | 'trunk' | '-';
  admin_status: 'up' | 'down' | '-';
  device_type: string;
  voice_vlan: 'remove_voice_vlan' | '-';
  dot1x: 'add_dot1x' | 'remove_dot1x' | '-';
};

export declare type RequestDetailType = {
  workflow: number | null;
  isSameUser: boolean;
  approve_status: 'before approve' | 'on approve' | 'after approve';
  business_justification: string;
  port_configurations: SwitchProvisioningRequestItem[];
  node_index: number;
  flow_status: string;
};

export declare type CancelOrApproveRequestType = {
  workflow: number | null;
  operation: 'approve' | 'reject' | 'cancel' | 'skip';
  operator?: string;
  node_index?: number | null;
  zr01_wan1_config?: ZR01type;
  zr02_wan1_config?: ZR01type;
};
// ZTO provisioning
declare type claimDeviceItem = {
  order_number: string;
  model: string;
  mac_address: string;
  serial_number: string;
  hostname: string;
};
declare type ZR01type = {
  dhcp_enabled: boolean;
  vlan_id: number;
  mx_static_ip: string;
  subnet_mask: string;
  gateway_ip: string;
  primary_dns: string;
  secondary_dns: string;
};
declare type ZtoRequestItem = {
  network_name: string;
  region: string;
  zr01_wan1_config: ZR01type;
  zr02_wan1_config: ZR01type;
  claim_device_list: claimDeviceItem[];
};

export declare type ZTOProvisioningTableItem = {
  id: number;
  created_at: string;
  requester: string;
  network_name: string;
  node_status: string;
  flow_status: string;
  workflow_status:
    | 'in_progress'
    | 'running'
    | 'error_paused'
    | 'error_terminated'
    | 'issue, done'
    | 'done'
    | 'waiting_for_approval'
    | 'canceled';
  port_configurations: SwitchProvisioningRequestItem[];
  workflow: number | null;
  approve_status: 'before approve' | 'on approve' | 'after approve';
  current_node_index: number;
  event: number | null;
};

export declare type CorrectWanRequestType = {
  node_index: number | null;
  workflow: number | null;
  operator: string;
  zr01_wan1_config: ZR01type;
  zr02_wan1_config: ZR01type;
};

export declare type EventApproveType = {
  approve_status: 'before approve' | 'on approve' | 'after approve';
  flow_status: string;
  workflow: number | null;
  node_index: number | null;
};

export declare type ZTOFunctionType = 'create_network' | 'add_access_switch' | null;
export declare type ZTOMaintenanceStatus =
  | 'Scheduling'
  | 'In Progress'
  | 'Error'
  | 'Closed'
  | 'Closed With Issue'
  | 'Canceled';
export declare type ZTOMaintenanceTableItem = {
  id: number;
  created_at: string;
  business_justification: string;
  device_name: string[];
  device_type: string;
  is_canceled: boolean;
  last_updated: string;
  meraki_flow_status: ZTOMaintenanceStatus;
  mist_flow_status: ZTOMaintenanceStatus;
  meraki_workflow: number;
  mist_workflow: number;
  network_name: string[];
  plan_end_at: string;
  plan_start_at: string;
  requester: string;
  no_site_id_list: string;
};

export declare type ZTOMaintenanceRequestType = {
  id: number;
  business_justification: string;
  device_name: string[];
  device_type: string;
  network_name: string[];
  plan_end_at: string;
  plan_start_at: string;
  region: 'AMER' | 'APAC' | 'EMEA';
};

export declare type layoutType = 'inline' | 'horizontal' | 'vertical';

export declare type actionButtonType = 'Approve' | 'Confirm' | 'Update' | 'Yes' | 'Rerun' | 'Skip';
