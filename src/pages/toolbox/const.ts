import type { SwitchProvisioningQueryItem } from './data';

export const macSearchPlaceholder =
  'Valid formats: xx:xx:xx:xx:xx:xx xx-xx-xx-xx-xx-xx xxxx.xxxx.xxxx xxxxxxxxxxxx';

// network allowlist name permission
export const nalOptions = {
  network_allow_list_all: [
    {
      name: 'Ginza-Allowlist',
      description: 'To access  wired and wireless network',
      paramsName: 'ginza_allowlist',
    },
    {
      name: 'VCSD_Whitelist_Permanent',
      description: 'Permanent allowlist for video conference devices',
      paramsName: 'vcsd_whitelist_permanent',
    },
    {
      name: 'IPPhone_Whitelist_Permanent',
      description: 'Permanent allowlist for IPPhones',
      paramsName: 'ipphone_whitelist_permanent',
    },
    {
      name: 'eBay_InfoSec_Exceptions',
      description: 'Permanent allowlist for devices with an InfoSec exception for full access',
      paramsName: 'ebay_infosec_exceptions',
    },
    {
      name: 'eBay-InternalOnly',
      description: 'Permanent allowlist for devices with an InfoSec exception for internal access',
      paramsName: 'ebay_internalonly',
    },
    {
      name: 'eBay-ExternalOnly',
      description: 'Permanent allowlist for devices with an InfoSec exception for internet access',
      paramsName: 'ebay_externalonly',
    },
    {
      name: 'ServiceNow_Blacklist',
      description: 'Permanent disallowlist',
      paramsName: 'servicenow_blacklist',
    },
    {
      name: 'eBay_Workstation_2d',
      description: '2-day temporary allowlist for laptop/workstation',
      paramsName: 'ebay_workstation_2d',
    },
    {
      name: 'Whitelist_IPPhone-14d',
      description: '14-day temporary allowlist for IPPhones',
      paramsName: 'whitelist_ipphone_14d',
    },
    {
      name: 'Whitelist_Printer-2d',
      description: '2-day temporary allowlist for printers',
      paramsName: 'whitelist_printer_2d',
    },
    {
      name: 'Whitelist_VCSD-2d',
      description: '2-day temporary allowlist for video conference devices',
      paramsName: 'whitelist_vcsd_2d',
    },
  ],
  network_allow_list_ginza_allowlist: [
    {
      name: 'Ginza-Allowlist',
      description: 'To access Ginza wired and wireless network',
      paramsName: 'ginza_allowlist',
    },
  ],
  network_allow_list_media_services: [
    {
      name: 'Whitelist_Printer-2d',
      description: '2-day temporary allowlist for printers',
      paramsName: 'whitelist_printer_2d',
    },
    {
      name: 'Whitelist_VCSD-2d',
      description: '2-day temporary allowlist for video conference devices',
      paramsName: 'whitelist_vcsd_2d',
    },
  ],
  network_allow_list_netOps: [
    {
      name: 'eBay_Workstation_2d',
      description: '2-day temporary allowlist for laptop/workstation',
      paramsName: 'ebay_workstation_2d',
    },
    {
      name: 'Whitelist_IPPhone-14d',
      description: '14-day temporary allowlist for IPPhones',
      paramsName: 'whitelist_ipphone_14d',
    },
    {
      name: 'Whitelist_Printer-2d',
      description: '2-day temporary allowlist for printers',
      paramsName: 'whitelist_printer_2d',
    },
    {
      name: 'Whitelist_VCSD-2d',
      description: '2-day temporary allowlist for video conference devices',
      paramsName: 'whitelist_vcsd_2d',
    },
  ],
  network_allow_list_telecom: [
    {
      name: 'Whitelist_IPPhone-14d',
      description: '14-day temporary allowlist for IPPhones',
      paramsName: 'whitelist_ipphone_14d',
    },
  ],
  network_allow_list_deskside_support: [
    {
      name: 'eBay_Workstation_2d',
      description: '2-day temporary allowlist for laptop/workstation',
      paramsName: 'ebay_workstation_2d',
    },
  ],
};

export const qalUserGuideUrl =
  'https://docs.google.com/presentation/d/13jbvT4_-eWWC6R2TGx0w1pxSXhjt8HyVCj6c4NQ7HgM/edit?usp=sharing';

export const switchPortGuideUrl =
  'https://docs.google.com/presentation/d/1mdQ29YD_gD469behbDc505sOIafIiq84tvNcL9j7r-U/edit?usp=sharing';

export const qalReportUrl =
  'https://outlook.office.com/mail/deeplink/compose/?mailtouri=mailto%3aDL-ebay-NSE%40ebay.com%3BDL-ebay-gns-devauth%40ebay.com';

export const portProvisioningReportUrl =
  'https://outlook.office.com/mail/deeplink/compose/?mailtouri=mailto%3aDL-ebay-NSE%40ebay.com%3BDL-ebay-irt%40ebay.com';

export const ztoMaintenanceMerakiSopUrl = 'https://wiki.corp.ebay.com/x/B4iFZg';
export const ztoMaintenanceMistSopUrl = 'https://wiki.corp.ebay.com/x/tqAaYQ';
export const sopUrl = 'https://wiki.corp.ebay.com/pages/viewpage.action?pageId=1629132622';
export const addAccessSwitchSopUrl =
  'https://wiki.corp.ebay.com/pages/viewpage.action?pageId=1695167365';
export const mappingColors = {
  running: 'blue',
  good_end: 'green',
  bad_end: 'green',
  error_paused: 'volcano',
  error_terminated: 'volcano',
  canceled_end: 'grey',
  waiting_for_approve: 'red',
  pending: 'red',
  Scheduling: 'green',
  Error: 'volcano',
  'In Progress': 'blue',
  'Closed with issue': 'red',
};
export const mappingStatus = {
  running: 'Running',
  error_paused: 'Stopped',
  error_terminated: 'Stopped',
  good_end: 'Done',
  bad_end: 'Done',
  canceled_end: 'Canceled',
  waiting_for_approve: 'Waiting for Approval',
};
export const ztoMappingStatus = {
  running: 'Running',
  error_paused: 'Stopped',
  error_terminated: 'Stopped',
  good_end: 'Done',
  bad_end: 'Done',
  canceled_end: 'Canceled',
  waiting_for_approve: 'Pending',
  pending: 'Pending',
};
export const workflowStatusEnum = {
  waiting_for_approve: {
    text: 'Waiting for Approval',
    status: 'waiting_for_approve',
  },
  good_end: {
    text: 'Done',
    status: 'good_end',
  },
  error_paused: {
    text: 'Stopped',
    status: 'error_paused',
  },
  canceled_end: {
    text: 'Canceled',
    status: 'canceled_end',
  },
  running: {
    text: 'Running',
    status: 'running',
  },
};
export const ztoWorkflowStatusEnum = {
  pending: {
    text: 'Pending',
    status: 'pending',
  },
  good_end: {
    text: 'Done',
    status: 'good_end',
  },
  error_paused: {
    text: 'Stopped',
    status: 'error_paused',
  },
  canceled_end: {
    text: 'Canceled',
    status: 'canceled_end',
  },
  running: {
    text: 'Running',
    status: 'running',
  },
};

export const defaultData: SwitchProvisioningQueryItem = [
  {
    device_name: { name: '', options: [], loading: false, display: 'none' },
    interface_name: { name: '', options: [], loading: false, display: 'none' },
    description: '',
    remove_description: false,
    vlan_id: null,
    trunk: false,
    admin_status: undefined,
    validateMessage: '',
    isRouter: false,
    voice_vlan: false,
    dot1x: undefined,
  },
];

export const configureDefaultData = [
  {
    vlan_id: '',
    mx_static_ip: '',
    subnet_mask: '255.255.255.248',
    gateway_ip: '',
    primary_dns: '8.8.8.8',
    secondary_dns: '1.1.1.1',
    dhcp_enabled: false,
  },
];

export const configureWanInitialValues = {
  zr01_wan1_config: configureDefaultData,
  zr02_wan1_config: configureDefaultData,
};
export const configureData = [
  { title: 'Configure WAN1 on ZR01', name: 'zr01_wan1_config' },
  { title: 'Configure WAN1 on ZR02', name: 'zr02_wan1_config' },
];

export const mappingWan = {
  vlan_id: 'VLAN ID',
  mx_static_ip: 'MX Static IP',
  subnet_mask: 'Subnet Mask',
  gateway_ip: 'Gateway IP',
  primary_dns: 'Primary DNS',
  secondary_dns: 'Secondary DNS',
  dhcp_enabled: 'DHCP Enabled',
};

export const mappingNetwork = {
  orgName: 'Org Name',
  region: 'Region',
  network_name: 'Network Name',
  network_tier: 'Network Tier',
};

export const noNeedDisplay = ['request_datetime', 'requester', 'zto_provisioning_id', 'time_zone'];

export const arrayNeedDisplay = {
  mac_address: 'Mac Address',
  claim_oid_or_sn_list: 'Claim Device',
};

export const mappingLabels = ['Order Number', 'Model', 'Mac Address', 'Serial Number', 'Hostname'];

export const networkTierOptions = [{ label: 'HA-SILVER', value: 'HA-SILVER' }];

export const deviceTypeEnum = {
  AP: { text: 'AP' },
  MX: { text: 'MX' },
  'Switch (with AP)': { text: 'Switch (with AP)' },
  'Whole Network': { text: 'Whole Network' },
};

export const statusEnum = {
  Scheduling: { text: 'Scheduling' },
  'In Progress': { text: 'In Progress' },
  Error: { text: 'Error' },
  Canceled: { text: 'Canceled' },
  Closing: { text: 'Closing' },
  Closed: { text: 'Closed' },
  'Closed with issue': { text: 'Closed with issue' },
};
export const regionOptions = [
  { label: 'AMER', value: 'AMER' },
  { label: 'APAC', value: 'APAC' },
  { label: 'EMEA', value: 'EMEA' },
];
export const regionEnum = () => {
  return {
    AMER: { text: 'AMER' },
    APAC: { text: 'APAC' },
    EMEA: { text: 'EMEA' },
  };
};
export const deviceTypeMappingName = {
  MX: 'Gateway',
  'Switch (with AP)': ['Core', 'Access'],
};
