export enum FlowStatusEnum {
  Ready = 'ready',
  Running = 'running',
  GoodEnd = 'good_end',
  BadEnd = 'bad_end',
  NotMatch = 'not_match',
  ErrorPaused = 'error_paused',
  ErrorTerminated = 'error_terminated',
  Timeout = 'timeout',
}

export enum WorkNodesDetailEnum {
  Running = 'running',
  Done = 'done',
  OuterError = 'outer_error',
  InnerError = 'inner_error',
  WaitingForApprove = 'waiting_for_approve',
}

export enum CertRenewHostStatusEnum {
  InProgress = 'in_progress',
  Done = 'done',
  ErrorPaused = 'error_paused',
  ErrorTerminated = 'error_terminated',
  Canceled = 'canceled_end',
}

export enum CertRenewHostRoleEnum {
  Source = 'source',
  Replica = 'replica',
}

export const ErrorWorkNodeStatus = [WorkNodesDetailEnum.InnerError, WorkNodesDetailEnum.OuterError];
export const ErrorFlowStatus = [
  FlowStatusEnum.BadEnd,
  FlowStatusEnum.ErrorPaused,
  FlowStatusEnum.ErrorTerminated,
  FlowStatusEnum.Timeout,
];

export const functionStatusEnum = {
  'add_quick_allow_list[general],remove_quick_allow_list[general],add_quick_allow_list,remove_quick_allow_list':
    {
      text: 'Quick Allow List',
      status:
        'add_quick_allow_list[general],remove_quick_allow_list[general],add_quick_allow_list,remove_quick_allow_list',
    },
  cert_renew: {
    text: 'LB Cert Renewal',
    status: 'lb_cert_renewal',
  },
  port_provisioning: {
    text: 'Port Provisioning',
    status: 'port_provisioning',
  },
  circuit_maintenance: {
    text: 'Corp Circuit Maintenance',
    status: 'circuit_maintenance',
  },
  'zto_create_network,zto_provisioning': {
    text: 'ZTO Create Network',
    status: 'zto_create_network,zto_provisioning',
  },
  zto_add_access_switch: {
    text: 'ZTO Add Access Switch',
    status: 'zto_add_access_switch',
  },
  'zto_maintenance_meraki,zto_maintenance_mist': {
    text: 'ZTO Maintenance',
    status: 'zto_maintenance_meraki,zto_maintenance_mist',
  },
};

export const mappingFunction = {
  'add_quick_allow_list[general]': 'Quick Allow List',
  'remove_quick_allow_list[general]': 'Quick Allow List',
  cert_renew: 'LB Cert Renewal',
  port_provisioning: 'Port Provisioning',
  circuit_maintenance: 'Corp Circuit Maintenance',
  zto_provisioning: 'ZTO Create Network',
  zto_add_access_switch: 'ZTO Add Access Switch',
  zto_create_network: 'ZTO Create Network',
  zto_maintenance_meraki: 'ZTO Maintenance',
  zto_maintenance_mist: 'ZTO Maintenance',
};

export const mappingColors = {
  ready: 'blue',
  running: 'blue',
  good_end: 'green',
  bad_end: 'green',
  error_paused: 'volcano',
  error_terminated: 'volcano',
  canceled_end: 'grey',
  not_match: 'volcano',
  timeout: 'volcano',
};

export const mappingStatus = {
  ready: 'Running',
  running: 'Running',
  error_paused: 'Stopped',
  error_terminated: 'Stopped',
  good_end: 'Done',
  bad_end: 'Done',
  canceled_end: 'Canceled',
  not_match: 'Stopped',
  timeout: 'Stopped',
};

export const workflowStatusEnum = {
  'good_end,bad_end': {
    text: 'Done',
    status: 'good_end, bad_end',
  },
  'error_paused,error_terminated,not_match,timeout': {
    text: 'Stopped',
    status: 'error_paused',
  },
  canceled_end: {
    text: 'Canceled',
    status: 'canceled_end',
  },
  'running,ready': {
    text: 'Running',
    status: 'running',
  },
};

export const warnNodes = {
  'configure MX WAN1 links': ['collect_n8n_configure_mx_wan1_links'],
  'Confirm whether to Submit Corp NetSec, VPN, ATOM requests': [
    'collect_submit_VPN_jira_ticket',
    'collect_add_watcher_to_VPN_jira_ticket',
    'collect_submit_Corp_NetSec_snow_ticket',
    'collect_sync_Corp_NetSec_REQ_number',
    'collect_submit_ATOM_snow_ticket',
    'collect_sync_ATOM_REQ_number',
  ],
  'Confirm whether to Submit Corp NetSec, VPN, ATOM requests again': [
    'collect_submit_VPN_jira_ticket_again',
    'collect_add_watcher_to_VPN_jira_ticket_again',
    'collect_submit_Corp_NetSec_snow_ticket_again',
    'collect_sync_Corp_NetSec_REQ_number_again',
    'collect_submit_ATOM_snow_ticket_again',
    'collect_sync_ATOM_REQ_number_again',
  ],
  'zto maintain': ['collect_n8n_add_site_or_site_group_to_suppressed_alarms'],
};

export const confirmNodeName = [
  'confirm actual cabling matches wiring matrix for all Meraki devices',
  'Confirm whether to Submit Corp NetSec, VPN, ATOM requests',
  'Confirm whether to Submit Corp NetSec, VPN, ATOM requests again',
  'rerun_verification',
  'update network and device tags to prod',
];
export const confirmStageName = [
  'request approval',
  'update MX WAN1 info',
  'check STP and port channel status',
];
